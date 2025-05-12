import type { Config } from "drizzle-kit";

export default {
  schema: "./database/schema.ts", // Path to your schema
  out: "./drizzle", // Directory for generated migrations
  dialect: "sqlite", // Using SQLite dialect
  dbCredentials: {
    url: "./sqlite.db", // Path to SQLite database file
  },
  verbose: true, // Optional: for more detailed logs
  strict: true, // Optional: for more rigorous checks
} satisfies Config;
