import { eq, desc, sql, inArray } from "drizzle-orm";

import { db } from "./db";
import { users, scripts, logs, ScriptType, Log, scriptTypes } from "./schema";
import { ScriptFromApi, UserFromApi } from "../types/api";
import useStore from "../stores/useStore";

//Users
export function updateUsers(
  data: UserFromApi[] = []
): { count: number } | false {
  const usersToInsert = data.map((user) => ({
    hash: user.hash,
    userId: user.user_id,
    groupId: user.events_groups_id,
    propertyIds: user.user_properties_ids?.split(",").map(Number),
    accreditation: user.accreditation,
  }));

  db.transaction((tx) => {
    tx.delete(users).run();
    if (usersToInsert.length) tx.insert(users).values(usersToInsert).run();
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
      propertyIds: user.user_properties_ids?.split(",").map(Number),
      userId: user.custom_user_id,
    })
    .onConflictDoUpdate({
      target: users.hash,
      set: {
        accreditation: user.accreditation,
        groupId: user.events_groups_id,
        propertyIds: user.user_properties_ids?.split(",").map(Number),
        userId: user.user_id,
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

export function updateScripts(
  data: ScriptFromApi[] = []
): { count: number } | false {
  const scriptsToInsert = data.map((script) => ({
    id: script.id,
    type: scriptTypes[script.type],
    order: script.order,
    dateTo: script.to ? new Date(script.to) : null,
    dateFrom: script.from ? new Date(script.from) : null,
    groupIds: script.script_groups_ids?.split(",").map(Number),
    propertyIds: script.script_properties_ids?.split(",").map(Number),
    semaforMode: script.semafor_mode as "in" | "out" | null,
  }));

  db.transaction((tx) => {
    tx.delete(scripts).run();
    if (scriptsToInsert.length)
      tx.insert(scripts).values(scriptsToInsert).run();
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
export function addLog(logData: Partial<Log>) {
  const eventId = useStore.getState().event?.id;

  return db
    .insert(logs)
    .values({
      ...logData,
      eventId,
      createdAt: new Date(),
    })
    .returning()
    .get();
}

export function updateLog(logId: number, logData: Partial<Log>) {
  return db
    .update(logs)
    .set(logData)
    .where(eq(logs.id, logId))
    .returning()
    .get();
}

export function updateLogs(logIds: number[], logData: Partial<Log>) {
  return db
    .update(logs)
    .set(logData)
    .where(inArray(logs.id, logIds))
    .returning()
    .get();
}

export function getRecentLogs(limit?: number) {
  if (limit)
    return db
      .select()
      .from(logs)
      .orderBy(desc(logs.createdAt))
      .limit(limit)
      .all();

  return db.select().from(logs).orderBy(desc(logs.createdAt)).all();
}

export function getLogById(id: number) {
  return db.select().from(logs).where(eq(logs.id, id)).get();
}

export function clearLogs() {
  db.delete(logs).run();
  return true;
}

export function getUserLogs(userId: number) {
  return db
    .select()
    .from(logs)
    .where(eq(logs.userId, userId))
    .orderBy(desc(logs.createdAt))
    .all();
}

export function getUnsyncedLogs() {
  return db
    .select()
    .from(logs)
    .where(eq(logs.synced, false))
    .orderBy(desc(logs.createdAt))
    .all();
}

export function clearUserLogs(userId: number) {
  db.delete(logs).where(eq(logs.userId, userId));
  return true;
}
