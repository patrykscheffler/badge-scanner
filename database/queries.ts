import { eq, desc, sql } from "drizzle-orm";

import { db } from "./db";
import { users, scripts, logs, settings, ScriptType, ScanType } from "./schema";

export function prepareDatabase() {
  db.run(sql`PRAGMA journal_mode = WAL;`);

  db.run(sql`
      DROP TABLE IF EXISTS badges;
    `);

  db.run(sql`
      CREATE TABLE IF NOT EXISTS settings (
        key text PRIMARY KEY NOT NULL,
        value text
      )
    `);

  db.run(sql`
      CREATE TABLE IF NOT EXISTS scripts (
        id integer PRIMARY KEY,
        type text,
        "order" integer DEFAULT 0,
        date_to integer,
        date_from integer,
        group_ids text,
        property_ids text
      )
    `);

  db.run(sql`
      CREATE TABLE IF NOT EXISTS users (
        user_id integer PRIMARY KEY NOT NULL,
        hash text,
        group_id integer,
        property_ids text
      )
    `);

  db.run(sql`
      CREATE TABLE IF NOT EXISTS logs (
        id integer PRIMARY KEY AUTOINCREMENT,
        date integer,
        hash text,
        user_id integer,
        type text,
        reason text
      )
    `);

  return true;
}

//Users
export function updateUsers(
  database: Array<{ hash: string; accreditation: number }>
): { count: number } | false {
  if (!database || !database.length) return false;

  db.transaction(async (tx) => {
    for (const row of database) {
      await tx
        .insert(users)
        .values({
          hash: row.hash,
          accreditation: row.accreditation,
        })
        .onConflictDoUpdate({
          target: users.hash,
          set: { accreditation: row.accreditation },
        });
    }
  });

  const result = db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .get();

  return { count: result?.count ?? 0 };
}

export function clearUsers() {
  db.delete(users);
  return true;
}

export function getAllUsers() {
  return db.select().from(users).all();
}

export function getUserByHash(hash: string) {
  return db.select().from(users).where(eq(users.hash, hash)).get();
}

export function updateUser(hash: string, accreditation: number) {
  return db
    .insert(users)
    .values({ hash, accreditation })
    .onConflictDoUpdate({
      target: users.hash,
      set: { accreditation },
    })
    .returning()
    .get();
}

export function deleteUser(hash: string) {
  return db.delete(users).where(eq(users.hash, hash)).returning().get();
}

//Scripts
export function getAllScripts() {
  return db.select().from(scripts).all();
}

export function getScriptsByType(type: ScriptType) {
  return db.select().from(scripts).where(eq(scripts.type, type)).all();
}

export function createScript(scriptData: {
  type: ScriptType;
  order?: number;
  dateTo?: Date;
  dateFrom?: Date;
  groupIds?: number[];
  propertyIds?: number[];
  soundFileId?: number;
  imageFileId?: number;
}) {
  return db.insert(scripts).values(scriptData).returning().get();
}

export function deleteScript(scriptId: number) {
  return db.delete(scripts).where(eq(scripts.id, scriptId)).returning().get();
}

//Logs
export function addLog(logData: {
  hash?: string;
  userId?: number;
  type: ScanType;
  reason?: string;
}) {
  return db
    .insert(logs)
    .values({
      ...logData,
      date: new Date(),
    })
    .returning()
    .get();
}

export function getRecentLogs(limit: number = 20) {
  return db.select().from(logs).orderBy(desc(logs.date)).limit(limit).all();
}

//Settings
export function getSetting(key: string) {
  return db.select().from(settings).where(eq(settings.key, key)).get();
}

export function saveSetting(key: string, value: any) {
  return db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } })
    .returning()
    .get();
}

export function deleteSetting(key: string) {
  return db.delete(settings).where(eq(settings.key, key)).returning().get();
}
