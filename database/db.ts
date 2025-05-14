import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { eq, and, lt, gte, asc, or } from "drizzle-orm";

import useStore from "../stores/useStore";
import {
  updateUsers as updateUsersQuery,
  clearUsers as clearUsersQuery,
  getUserByHash,
  updateScripts as updateScriptsQuery,
  clearScripts as clearScriptsQuery,
  getRecentLogs as getRecentLogsQuery,
  addLog as addLogQuery,
  clearLogs as clearLogsQuery,
  getUserLogs as getUserLogsQuery,
  clearUserLogs as clearUserLogsQuery,
  updateLog as updateLogQuery,
  getUnsyncedLogs,
} from "./queries";
import { ScriptFromApi, UserFromApi } from "../types/api";
import { Log, scripts, User } from "./schema";
import { Status } from "../types";
import LogEffects from "../constants/LogEffects";

export const sqlite = SQLite.openDatabaseSync("db");
export const db = drizzle(sqlite);

export function updateUsers(data: UserFromApi[]) {
  if (!data || !data.length) return;

  try {
    const result = updateUsersQuery(data);

    useStore.setState({
      database: {
        ...useStore.getState().database,
        lastUpdate: new Date(),
        users: result ? result.count : 0,
      },
      isReady: true,
    });
  } catch (error) {
    console.error("Error updating users in database:", error);
  }
}

export function getUser(hash: string) {
  try {
    return getUserByHash(hash);
  } catch (error) {
    console.error("Error getting user from database:", error);
  }
}

export function clearUsers() {
  try {
    clearUsersQuery();

    useStore.setState({
      database: {
        ...useStore.getState().database,
        lastUpdate: new Date(),
        users: 0,
      },
    });
  } catch (error) {
    console.error("Error clearing users in database:", error);
  }
}

export function updateScripts(data: ScriptFromApi[]) {
  if (!data || !data.length) return;

  try {
    const result = updateScriptsQuery(data);

    useStore.setState({
      database: {
        ...useStore.getState().database,
        lastUpdate: new Date(),
        scripts: result ? result.count : 0,
      },
    });
  } catch (error) {
    console.error("Error updating scripts in database:", error);
  }
}

export function clearScripts() {
  try {
    clearScriptsQuery();

    useStore.setState({
      database: {
        ...useStore.getState().database,
        lastUpdate: new Date(),
        scripts: 0,
      },
    });
  } catch (error) {
    console.error("Error clearing scripts in database:", error);
  }
}

export function getRecentLogs(limit?: number) {
  try {
    return getRecentLogsQuery(limit);
  } catch (error) {
    console.error("Error getting recent logs from database:", error);
  }
}

export function addLog(logData: Partial<Log>) {
  try {
    return addLogQuery(logData);
  } catch (error) {
    console.error("Error adding log to database:", error);
  }
}

export function updateLog(logId: number, logData: Partial<Log>) {
  try {
    return updateLogQuery(logId, logData);
  } catch (error) {
    console.error("Error updating log in database:", error);
  }
}

export function clearLogs() {
  try {
    clearLogsQuery();
  } catch (error) {
    console.error("Error clearing logs from database:", error);
  }
}

export function getUserLogs(userId: number) {
  try {
    return getUserLogsQuery(userId);
  } catch (error) {
    console.error("Error getting user logs from database:", error);
  }
}

export function clearUserLogs(userId: number) {
  try {
    clearUserLogsQuery(userId);
  } catch (error) {
    console.error("Error clearing user logs from database:", error);
  }
}

export const syncLogs = ({
  logId,
  attempt = 0,
}: {
  logId?: number;
  attempt?: number;
}) => {
  const socket = useStore((state) => state.socket);

  if (attempt >= 5 || !socket) return;

  const device = useStore((state) => state.device);
  const deviceName = device?.name;

  const logs = getRecentLogs();

  socket
    .timeout(5000)
    .emit(
      "sync-logs",
      deviceName,
      logs,
      (error: any, response: { status: "ok" | "error" }) => {
        if (error) {
          syncLogs({ logId, attempt: attempt + 1 });
        } else {
          if (response.status === "ok" && logId) {
            updateLog(logId, { synced: true });
          } else {
            syncLogs({ logId, attempt: attempt + 1 });
          }
        }
      }
    );
};

export function scanBadge(hash: string): Status | null {
  const user = getUser(hash);

  let log: Log | undefined;

  if (!user) {
    log = addLog({
      effect: LogEffects.effect.device_forbidden_scan,
    });

    syncLogs({ logId: log?.id });

    return "forbidden";
  }

  if (user.accreditation === 4) {
    log = addLog({
      effect: LogEffects.effect.device_warning_scan,
      userId: user.userId,
    });

    syncLogs({ logId: log?.id });

    return "warning";
  }

  if (user.accreditation === 1) {
    const status = findPositiveScript(user);

    return status as Status;
  }

  return null;
}

export function syncUnsyncedLogs(attempt = 0) {
  const socket = useStore((state) => state.socket);
  const connected = useStore((state) => state.connected);

  if (!connected || !socket || attempt >= 5) return;

  const device = useStore((state) => state.device);
  const deviceName = device?.name;

  const unsyncedLogs = getUnsyncedLogs();

  if (!unsyncedLogs.length) return;

  socket
    .timeout(5000)
    .emit(
      "sync-logs",
      deviceName,
      unsyncedLogs,
      (error: any, response: { status: "ok" | "error" }) => {
        if (error) {
          syncUnsyncedLogs(attempt + 1);
        } else {
          if (response.status === "ok") {
            unsyncedLogs.forEach((log) => {
              updateLog(log.id, { synced: true });
            });
          } else {
            syncUnsyncedLogs(attempt + 1);
          }
        }
      }
    );
}

function findPositiveScript(user: User): Status | undefined {
  if (!user) return;

  const socket = useStore((state) => state.socket);

  const allPositiveScripts = db
    .select()
    .from(scripts)
    .where(
      and(
        or(
          eq(scripts.type, "positive"),
          eq(scripts.type, "semafor_in"),
          eq(scripts.type, "semafor_in_out")
        ),
        lt(scripts.dateFrom, new Date()),
        gte(scripts.dateTo, new Date())
      )
    )
    .orderBy(asc(scripts.order))
    .all();

  // get positive scripts that meets conditions
  const positiveScripts = allPositiveScripts.filter((script) => {
    const scriptGroupIds = (script.groupIds || []) as number[];
    const scriptPropertyIds = (script.propertyIds || []) as number[];
    const userPropertyIds = (user.propertyIds || []) as number[];

    const checkGroup =
      !scriptGroupIds.length || scriptGroupIds.includes(user.groupId || 0);

    const checkProperties =
      !scriptPropertyIds.length ||
      userPropertyIds.some((propertyId) =>
        scriptPropertyIds.includes(propertyId)
      );

    return checkGroup && checkProperties;
  });

  let status = "forbidden";

  if (positiveScripts?.length > 0) {
    const connected = useStore((state) => state.connected);

    const validateScan = ({
      userId,
      scriptId,
      attempt = 0,
    }: {
      userId: number;
      scriptId: number;
      attempt?: number;
    }) => {
      if (attempt >= 5 || !socket) return false;

      const device = useStore((state) => state.device);
      const deviceName = device?.name;

      socket
        .timeout(5000)
        .emit(
          "validate_scan",
          { hostname: deviceName, userId, scriptId },
          (error: any, response: { status: "ok" | "error" }) => {
            if (error) {
              validateScan({ userId, scriptId, attempt: attempt + 1 });
            } else {
              if (response.status === "ok") return true;
              else return false;
            }
          }
        );
    };

    for (let positiveScript of positiveScripts) {
      if (positiveScript.type === "positive") {
        const log = addLog({
          effect: LogEffects.effect.device_positive_scan,
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        syncLogs({ logId: log?.id });

        status = "positive";
        break;
      } else if (positiveScript.type === "semafor_in") {
        if (!connected) {
          addLog({
            effect: LogEffects.effect.device_warning_scan,
            effectDetails:
              LogEffects.effectDetails.device_no_ethernet_scan_details,
            userId: user.userId,
            scriptId: positiveScript.id,
          });

          status = "warning";
          break;
        }

        const isScanValid = validateScan({
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        if (!isScanValid) continue;

        const log = addLog({
          effect: LogEffects.effect.device_semafor_in_scan,
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        syncLogs({ logId: log?.id });

        status = "positive";
        break;
      } else if (positiveScript.type === "semafor_in_out") {
        if (!connected) {
          addLog({
            effect: LogEffects.effect.device_warning_scan,
            effectDetails:
              LogEffects.effectDetails.device_no_ethernet_scan_details,
            userId: user.userId,
            scriptId: positiveScript.id,
          });

          status = "warning";
          break;
        }

        const isScanValid = validateScan({
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        if (!isScanValid) continue;

        const log = addLog({
          effect:
            positiveScript.semaforMode === "in"
              ? LogEffects.effect.device_semafor_in_scan
              : LogEffects.effect.device_semafor_out_scan,
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        syncLogs({ logId: log?.id });

        status = "positive";
        break;
      }
    }
  }

  if (status === "forbidden") {
    const log = addLog({
      effect: LogEffects.effect.device_forbidden_scan,
      userId: user.userId,
    });

    syncLogs({ logId: log?.id });
  }

  return status as Status;
}
