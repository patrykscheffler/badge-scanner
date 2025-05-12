import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

import useStore from "../stores/useStore";
import {
  updateUsers as updateUsersQuery,
  clearUsers as clearUsersQuery,
  getUserByHash,
  updateScripts as updateScriptsQuery,
  clearScripts as clearScriptsQuery,
} from "./queries";
import { ScriptFromApi, UserFromApi } from "../types/api";

export const sqlite = SQLite.openDatabaseSync("db");
export const db = drizzle(sqlite);

export async function updateUsers(data: UserFromApi[]) {
  if (!data || !data.length) return;

  try {
    const result = await updateUsersQuery(data);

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

export async function updateScripts(data: ScriptFromApi[]) {
  if (!data || !data.length) return;

  try {
    const result = await updateScriptsQuery(data);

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
