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
  getLogById as getLogByIdQuery,
  addLog as addLogQuery,
  clearLogs as clearLogsQuery,
  getUserLogs as getUserLogsQuery,
  clearUserLogs as clearUserLogsQuery,
  updateLog as updateLogQuery,
  updateLogs as updateLogsQuery,
  getUnsyncedLogs,
} from "./queries";
import { ScriptFromApi, UserFromApi } from "../types/api";
import { Log, scripts, User } from "./schema";
import { Status } from "../types";
import LogEffects from "../constants/LogEffects";

export const sqlite = SQLite.openDatabaseSync("db");
export const db = drizzle(sqlite);

export function updateUsers(data: UserFromApi[]) {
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

export function getLogById(id: number) {
  try {
    return getLogByIdQuery(id);
  } catch (error) {
    console.error("Error getting log from database:", error);
  }
}

export function addLog(logData: Partial<Log>, sync = true) {
  try {
    const log = addLogQuery(logData);
    if (sync) syncLog({ logId: log.id });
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

export function updateLogs(logIds: number[], logData: Partial<Log>) {
  try {
    return updateLogsQuery(logIds, logData);
  } catch (error) {
    console.error("Error updating logs in database:", error);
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

export async function syncLog({
  logId,
  attempt = 0,
}: {
  logId: number;
  attempt?: number;
}) {
  const socket = useStore.getState().socket;

  if (attempt >= 5 || !socket) return;

  const device = useStore.getState().device;
  const deviceName = device?.name;

  const log = getLogById(logId);
  if (!log) return;

  try {
    const response = await socket
      .timeout(5000)
      .emitWithAck("sync_logs", deviceName, [log]);

    if (response.status === "ok" && logId) {
      updateLog(logId, { synced: true });
    } else {
      return syncLog({ logId, attempt: attempt + 1 });
    }
  } catch (e) {
    // the server did not acknowledge the event in the given delay
    return syncLog({ logId, attempt: attempt + 1 });
  }
}

export async function scanBadge(hash: string): Promise<Status | null> {
  const user = getUser(hash);

  if (!user) {
    addLog({ effect: LogEffects.effect.device_forbidden_scan });

    return "forbidden";
  }

  if (user.accreditation === 4) {
    addLog({
      effect: LogEffects.effect.device_warning_scan,
      userId: user.userId,
    });

    return "warning";
  }

  if (user.accreditation === 1) {
    const status = await findPositiveScript(user);

    return status as Status;
  }

  return null;
}

export async function syncUnsyncedLogs(attempt = 0) {
  const socket = useStore.getState().socket;
  const connected = useStore.getState().connected;

  if (!connected || !socket || attempt >= 5) return;

  const device = useStore.getState().device;
  const deviceName = device?.name;

  const unsyncedLogs = getUnsyncedLogs();
  if (!unsyncedLogs.length) return;

  try {
    const response = await socket
      .timeout(5000)
      .emitWithAck("sync_logs", deviceName, unsyncedLogs);

    if (response.status === "ok") {
      updateLogs(
        unsyncedLogs.map((log) => log.id),
        { synced: true }
      );
    } else {
      return syncUnsyncedLogs(attempt + 1);
    }
  } catch (e) {
    return syncUnsyncedLogs(attempt + 1);
  }
}

async function validateScan({
  userId,
  scriptId,
  attempt = 0,
}: {
  userId: number;
  scriptId: number;
  attempt?: number;
}) {
  const socket = useStore.getState().socket;
  const device = useStore.getState().device;
  const deviceName = device?.name;

  if (attempt >= 5 || !socket) return false;

  try {
    const response = await socket.timeout(5000).emitWithAck("validate_scan", {
      hostname: deviceName,
      userId,
      scriptId,
    });

    if (response.status === "ok") return true;
    else return false;
  } catch (e) {
    // the server did not acknowledge the event in the given delay
    return validateScan({ userId, scriptId, attempt: attempt + 1 });
  }
}

async function findPositiveScript(user: User) {
  if (!user) return;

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

  let status: Status = "forbidden";

  if (positiveScripts?.length > 0) {
    const connected = useStore.getState().connected;

    for (let positiveScript of positiveScripts) {
      if (positiveScript.type === "positive") {
        addLog({
          effect: LogEffects.effect.device_positive_scan,
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        status = "positive";
        break;
      } else if (positiveScript.type === "semafor_in") {
        if (!connected) {
          addLog(
            {
              effect: LogEffects.effect.device_forbidden_scan,
              effectDetails:
                LogEffects.effectDetails.device_no_ethernet_scan_details,
              userId: user.userId,
              scriptId: positiveScript.id,
            },
            false
          );

          status = "forbidden";
          break;
        }

        const isScanValid = await validateScan({
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        if (!isScanValid) continue;

        addLog({
          effect: LogEffects.effect.device_semafor_in_scan,
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        status = "positive";
        break;
      } else if (positiveScript.type === "semafor_in_out") {
        if (!connected) {
          addLog(
            {
              effect: LogEffects.effect.device_forbidden_scan,
              effectDetails:
                LogEffects.effectDetails.device_no_ethernet_scan_details,
              userId: user.userId,
              scriptId: positiveScript.id,
            },
            false
          );

          status = "forbidden";
          break;
        }

        const isScanValid = await validateScan({
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        if (!isScanValid) continue;

        addLog({
          effect:
            positiveScript.semaforMode === "in"
              ? LogEffects.effect.device_semafor_in_scan
              : LogEffects.effect.device_semafor_out_scan,
          userId: user.userId,
          scriptId: positiveScript.id,
        });

        status = "positive";
        break;
      }
    }
  }

  if (status === "forbidden") {
    addLog({
      effect: LogEffects.effect.device_forbidden_scan,
      userId: user.userId,
    });
  }

  return status as Status;
}

export async function resetDatabase() {
  try {
    clearScripts();
    clearUsers();
    clearLogs();

    const socket = useStore.getState().socket;
    const device = useStore.getState().device;
    const deviceName = device?.name;

    useStore.setState({
      database: {
        ...useStore.getState().database,
        lastUpdate: new Date(),
        users: 0,
      },
      event: null,
    });

    socket?.emit("introduce", "scanner", deviceName);
  } catch (error) {
    console.error("Error resetting database:", error);
  }
}
