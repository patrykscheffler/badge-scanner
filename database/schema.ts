import { text, integer, sqliteTable } from "drizzle-orm/sqlite-core";

export const badges = sqliteTable("badges", {
  hash: text("hash").primaryKey(),
  accreditation: integer("accreditation"),
});

export const scriptTypes = [
  "idle",
  "forbidden",
  "positive",
  "warning",
] as const;
export type ScriptType = (typeof scriptTypes)[number];

export const scanTypes = ["forbidden", "positive", "warning"] as const;
export type ScanType = (typeof scanTypes)[number];

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value", { mode: "json" }),
});

export const scripts = sqliteTable("scripts", {
  id: integer("id").primaryKey(),
  type: text("type", { enum: scriptTypes }),
  order: integer("order").default(0),
  dateTo: integer("date_to", { mode: "timestamp" }),
  dateFrom: integer("date_from", { mode: "timestamp" }),
  groupIds: text("group_ids", { mode: "json" }),
  propertyIds: text("property_ids", { mode: "json" }),
});

export const users = sqliteTable("users", {
  userId: integer("user_id").primaryKey().notNull(),
  hash: text("hash"),
  groupId: integer("group_id"),
  propertyIds: text("property_ids", { mode: "json" }),
});

export const logs = sqliteTable("logs", {
  id: integer("id", { mode: "number" }).primaryKey({ autoIncrement: true }),
  date: integer("date", { mode: "timestamp" }),
  hash: text("hash"),
  userId: integer("user_id"),
  type: text("type", { enum: scanTypes }),
  reason: text("reason"),
});

export type Badge = typeof badges.$inferSelect;
export type Setting = typeof settings.$inferSelect;
export type Script = typeof scripts.$inferSelect;
export type User = typeof users.$inferSelect;
export type Log = typeof logs.$inferSelect;
