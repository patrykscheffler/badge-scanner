import { eq, desc, sql } from "drizzle-orm";

import { db } from "./db";
import { users, scripts, logs, ScriptType, ScanType } from "./schema";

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
