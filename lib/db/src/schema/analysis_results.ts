import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { debugSessionsTable } from "./debug_sessions";

export const analysisResultsTable = pgTable("analysis_results", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull().references(() => debugSessionsTable.id, { onDelete: "cascade" }),
  rootCause: text("root_cause").notNull(),
  fixedCode: text("fixed_code").notNull(),
  explanation: text("explanation").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAnalysisResultSchema = createInsertSchema(analysisResultsTable).omit({ id: true, createdAt: true });
export type InsertAnalysisResult = z.infer<typeof insertAnalysisResultSchema>;
export type AnalysisResult = typeof analysisResultsTable.$inferSelect;
