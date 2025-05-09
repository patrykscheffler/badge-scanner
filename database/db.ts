import * as SQLite from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";

import useStore from "../stores/useStore";
import {
  prepareDatabase as prepareDatabaseQuery,
  updateBadges as updateBadgesQuery,
  clearBadges as clearBadgesQuery,
  getBadgeByHash,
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

export function updateBadges(
  database: Array<{ hash: string; accreditation: number }>
) {
  if (!database || !database.length) return;

  try {
    const result = updateBadgesQuery(database);

    useStore.setState({
      database: {
        lastUpdate: new Date(),
        badges: result ? result.count : 0,
      },
      isReady: true,
    });
  } catch (error) {
    console.error("Error updating database:", error);
  }
}

export function getBadge(hash: string) {
  try {
    return getBadgeByHash(hash);
  } catch (error) {
    console.error("Error getting badge:", error);
  }
}

export function clearBadges() {
  try {
    clearBadgesQuery();

    useStore.setState({
      database: { lastUpdate: new Date(), badges: 0 },
    });
  } catch (error) {
    console.error("Error clearing database:", error);
  }
}
