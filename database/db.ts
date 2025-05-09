import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

import useStore from "../stores/useStore";
import {
  prepareDatabase as prepareDatabaseQuery,
  updateUsers as updateUsersQuery,
  clearUsers as clearUsersQuery,
  getUserByHash,
} from "./queries";

export const sqlite = SQLite.openDatabaseSync("db");
export const db = drizzle(sqlite);

export function prepareDatabase() {
  try {
    prepareDatabaseQuery();
  } catch (error) {
    console.error("Error preparing database:", error);
  }
}

export function updateUsers(
  database: Array<{ hash: string; accreditation: number }>
) {
  if (!database || !database.length) return;

  try {
    const result = updateUsersQuery(database);

    useStore.setState({
      database: {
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
      database: { lastUpdate: new Date(), users: 0 },
    });
  } catch (error) {
    console.error("Error clearing users in database:", error);
  }
}
