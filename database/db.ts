import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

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
} from "./queries";
import { ScriptFromApi, UserFromApi } from "../types/api";
import { ScanType } from "./schema";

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

export function addLog(logData: {
  hash?: string;
  userId?: number;
  type: ScanType;
  reason?: string;
}) {
  try {
    return addLogQuery(logData);
  } catch (error) {
    console.error("Error adding log to database:", error);
  }
}

export function clearLogs() {
  try {
    clearLogsQuery();
  } catch (error) {
    console.error("Error clearing logs from database:", error);
  }
}

export function getUserLogs(userHash: string) {
  try {
    return getUserLogsQuery(userHash);
  } catch (error) {
    console.error("Error getting user logs from database:", error);
  }
}

export function clearUserLogs(userHash: string) {
  try {
    clearUserLogsQuery(userHash);
  } catch (error) {
    console.error("Error clearing user logs from database:", error);
  }
}
