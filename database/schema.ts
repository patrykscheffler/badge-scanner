import { text, integer, sqliteTable } from "drizzle-orm/sqlite-core";

export const scriptTypes = [
  "idle",
  "forbidden",
  "positive",
  "warning",
  "semafor_in",
  "semafor_in_out",
] as const;
export type ScriptType = (typeof scriptTypes)[number];

export const semaforModes = ["in", "out"] as const;
export type SemaforMode = (typeof semaforModes)[number];

export const scripts = sqliteTable("scripts", {
  id: integer("id").primaryKey(),
  type: text("type", { enum: scriptTypes }),
  order: integer("order").default(0),
  dateTo: integer("date_to", { mode: "timestamp" }),
  dateFrom: integer("date_from", { mode: "timestamp" }),
  groupIds: text("group_ids", { mode: "json" }).$type<number[]>(),
  propertyIds: text("property_ids", { mode: "json" }).$type<number[]>(),
  semaforMode: text("semafor_mode", { enum: semaforModes }),
});

export const users = sqliteTable("users", {
  userId: integer("user_id").primaryKey().notNull(),
  hash: text("hash"),
  groupId: integer("group_id"),
  propertyIds: text("property_ids", { mode: "json" }).$type<number[]>(),
  accreditation: integer("accreditation"),
});

export const logs = sqliteTable("logs", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  userId: integer("user_id"),
  scriptId: integer("script_id"),
  eventId: integer("event_id"),
  effect: integer("effect"),
  effectDetails: integer("effect_details"),
  createdAt: integer("created_at", { mode: "timestamp" }),
  synced: integer("synced", { mode: "boolean" }).default(false),
});

export type Script = typeof scripts.$inferSelect;
export type User = typeof users.$inferSelect;
export type Log = typeof logs.$inferSelect;
