import { eq, desc, sql } from "drizzle-orm";

import { db } from "./db";
import { users, scripts, logs, ScriptType, ScanType } from "./schema";
import { ScriptFromApi, UserFromApi } from "../types/api";

//Users
export async function updateUsers(
  data: UserFromApi[]
): Promise<{ count: number } | false> {
  if (!data || !data.length) return false;

  await db.transaction(async (tx) => {
    for (const row of data) {
      await tx
        .insert(users)
        .values({
          hash: row.hash,
          accreditation: row?.accreditation,
          groupId: row.events_groups_id,
          propertyIds: row.user_properties_ids.split(",").map(Number),
          userId: row.custom_user_id,
        })
        .onConflictDoUpdate({
          target: users.hash,
          set: {
            accreditation: row?.accreditation,
            groupId: row.events_groups_id,
            propertyIds: row.user_properties_ids.split(",").map(Number),
            userId: row.custom_user_id,
          },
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

export function updateUser(user: UserFromApi) {
  return db
    .insert(users)
    .values({
      hash: user.hash,
      accreditation: user.accreditation,
      groupId: user.events_groups_id,
      propertyIds: user.user_properties_ids.split(",").map(Number),
      userId: user.custom_user_id,
    })
    .onConflictDoUpdate({
      target: users.hash,
      set: {
        accreditation: user.accreditation,
        groupId: user.events_groups_id,
        propertyIds: user.user_properties_ids.split(",").map(Number),
        userId: user.custom_user_id,
      },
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

export async function updateScripts(data: ScriptFromApi[]) {
  if (!data || !data.length) return false;

  await db.transaction(async (tx) => {
    for (const row of data) {
      await tx
        .insert(scripts)
        .values({
          id: row.id,
          type: row.type as ScriptType,
          order: row.order,
          dateTo: row.to ? new Date(row.to) : null,
          dateFrom: row.from ? new Date(row.from) : null,
          groupIds: row.groups_ids,
          propertyIds: row.properties_ids,
        })
        .onConflictDoUpdate({
          target: scripts.id,
          set: {
            type: row.type as ScriptType,
            order: row.order,
            dateTo: row.to ? new Date(row.to) : null,
            dateFrom: row.from ? new Date(row.from) : null,
            groupIds: row.groups_ids,
            propertyIds: row.properties_ids,
          },
        });
    }
  });

  const result = db
    .select({ count: sql<number>`count(*)` })
    .from(scripts)
    .get();

  return { count: result?.count ?? 0 };
}

export function clearScripts() {
  db.delete(scripts);
  return true;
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
