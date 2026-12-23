import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const debugSessionsTable = pgTable("debug_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  language: text("language").notNull(),
  code: text("code").notNull(),
  errorMessage: text("error_message").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDebugSessionSchema = createInsertSchema(debugSessionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDebugSession = z.infer<typeof insertDebugSessionSchema>;
export type DebugSession = typeof debugSessionsTable.$inferSelect;
