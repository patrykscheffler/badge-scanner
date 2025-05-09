import { z } from "zod";

export const scriptTypes = [
  "idle",
  "forbidden",
  "positive",
  "warning",
] as const;
export type ScriptType = (typeof scriptTypes)[number];

export const scanTypes = ["forbidden", "positive", "warning"] as const;
export type ScanType = (typeof scanTypes)[number];

export interface Setting {
  key: string;
  value: any;
}

export interface File {
  id: number;
  name: string;
}

export interface Script {
  id: number;
  type: ScriptType;
  order: number;
  dateTo?: Date;
  dateFrom?: Date;
  groupIds?: number[];
  propertyIds?: number[];
  soundFileId?: number;
  imageFileId?: number;
}

export interface User {
  userId: number;
  hash: string;
  groupId?: number;
  propertyIds?: number[];
}

export interface Log {
  id: number;
  date: Date;
  hash?: string;
  userId?: number;
  type: ScanType;
  reason?: string;
}

export const settingSchema = z.object({
  key: z.string(),
  value: z.any(),
});

export const fileSchema = z.object({
  id: z.number(),
  name: z.string(),
});

export const scriptSchema = z.object({
  id: z.number(),
  type: z.enum(scriptTypes),
  order: z.number().default(0),
  dateTo: z.date().optional(),
  dateFrom: z.date().optional(),
  groupIds: z.array(z.number()).optional(),
  propertyIds: z.array(z.number()).optional(),
  soundFileId: z.number().optional(),
  imageFileId: z.number().optional(),
});

export const userSchema = z.object({
  userId: z.number(),
  hash: z.string(),
  groupId: z.number().optional(),
  propertyIds: z.array(z.number()).optional(),
});

export const logSchema = z.object({
  id: z.number(),
  date: z.date().default(() => new Date()),
  hash: z.string().optional(),
  userId: z.number().optional(),
  type: z.enum(scanTypes),
  reason: z.string().optional(),
});
