import * as SQLite from "expo-sqlite";

import useStore from "../stores/useStore";
import { User } from "./schema";

type Badge = Pick<User, "hash"> & { accreditation: number };

export const db = SQLite.openDatabaseSync("db");

export async function prepareDatabase() {
  try {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS badges (hash text PRIMARY KEY NOT NULL, accreditation int);
    `);
  } catch (error) {
    console.error("Error preparing database:", error);
  }
}

export async function updateDatabase(database: Badge[]) {
  if (!database) return;

  const statement = db.prepareSync(
    "INSERT INTO badges (hash, accreditation) VALUES (?, ?) ON CONFLICT (hash) DO UPDATE SET accreditation = EXCLUDED.accreditation"
  );
  try {
    for (const row of database) {
      await statement.executeAsync(row.hash, row.accreditation);
    }

    const result = await db.getFirstAsync<{ count: number }>(
      "SELECT COUNT(*) AS count FROM badges"
    );
    const badges = result?.count ?? 0;

    useStore.setState({
      database: { lastUpdate: new Date(), badges },
      isReady: true,
    });
  } catch (error) {
    console.error("Error updating database:", error);
  } finally {
    statement.finalizeSync();
  }
}

export async function getBadge(hash: string) {
  try {
    const badge = await db.getFirstAsync<Badge>(
      "SELECT * FROM badges WHERE hash LIKE ?",
      hash
    );
    return badge;
  } catch (error) {
    console.error("Error getting badge:", error);
  }
}

export async function clearDatabase() {
  try {
    await db.runAsync("DELETE FROM badges");

    useStore.setState({
      database: { lastUpdate: new Date(), badges: 0 },
    });
  } catch (error) {
    console.error("Error clearing database:", error);
  }
}
