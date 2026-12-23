import { Router, type IRouter } from "express";
import { db, debugSessionsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { sql } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/stats/summary", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const userId = req.userId!;

  const allSessions = await db
    .select({ status: debugSessionsTable.status, language: debugSessionsTable.language })
    .from(debugSessionsTable)
    .where(eq(debugSessionsTable.userId, userId));

  const totalSessions = allSessions.length;
  const analyzedSessions = allSessions.filter((s) => s.status === "analyzed").length;
  const pendingSessions = allSessions.filter((s) => s.status !== "analyzed").length;

  const langMap: Record<string, number> = {};
  for (const s of allSessions) {
    langMap[s.language] = (langMap[s.language] ?? 0) + 1;
  }
  const languageBreakdown = Object.entries(langMap).map(([language, count]) => ({
    language,
    count,
  }));

  res.json({ totalSessions, analyzedSessions, pendingSessions, languageBreakdown });
});

router.get("/stats/recent", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const userId = req.userId!;

  const sessions = await db
    .select()
    .from(debugSessionsTable)
    .where(eq(debugSessionsTable.userId, userId))
    .orderBy(desc(debugSessionsTable.createdAt))
    .limit(10);

  res.json(sessions);
});

export default router;
