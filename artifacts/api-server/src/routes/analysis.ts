import { Router, type IRouter } from "express";
import { db, debugSessionsTable, analysisResultsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { AnalyzeSessionParams, GetAnalysisParams } from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { analyzeCode, describeAnalysisError } from "../lib/gemini";

import { rateLimit } from "../middlewares/limit";

const router: IRouter = Router();
const analysisLimit = rateLimit("analysis", 20, 3600, true);

router.post("/sessions/:id/analyze", requireAuth, analysisLimit, async (req: AuthRequest, res): Promise<void> => {
  const params = AnalyzeSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db
    .select()
    .from(debugSessionsTable)
    .where(
      and(eq(debugSessionsTable.id, params.data.id), eq(debugSessionsTable.userId, req.userId!))
    );

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  await db
    .update(debugSessionsTable)
    .set({ status: "analyzing" })
    .where(eq(debugSessionsTable.id, session.id));

  try {
    const result = await analyzeCode(session.language, session.code, session.errorMessage);

    const [analysis] = await db
      .insert(analysisResultsTable)
      .values({
        sessionId: session.id,
        rootCause: result.rootCause,
        fixedCode: result.fixedCode,
        explanation: result.explanation,
      })
      .returning();

    await db
      .update(debugSessionsTable)
      .set({ status: "analyzed" })
      .where(eq(debugSessionsTable.id, session.id));

    res.json(analysis);
  } catch (err) {
    const message = describeAnalysisError(err);
    req.log.error({ message }, "AI analysis failed");
    await db
      .update(debugSessionsTable)
      .set({ status: "failed" })
      .where(eq(debugSessionsTable.id, session.id));
    res.status(503).json({ error: message });
  }
});

router.get("/sessions/:id/analysis", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = GetAnalysisParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [session] = await db
    .select()
    .from(debugSessionsTable)
    .where(
      and(eq(debugSessionsTable.id, params.data.id), eq(debugSessionsTable.userId, req.userId!))
    );

  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  const [analysis] = await db
    .select()
    .from(analysisResultsTable)
    .where(eq(analysisResultsTable.sessionId, session.id))
    .orderBy(desc(analysisResultsTable.createdAt));

  if (!analysis) {
    res.status(404).json({ error: "No analysis found for this session" });
    return;
  }

  res.json(analysis);
});

export default router;
