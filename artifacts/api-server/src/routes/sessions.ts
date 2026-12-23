import { Router, type IRouter } from "express";
import { db, debugSessionsTable, analysisResultsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import {
  CreateSessionBody,
  GetSessionParams,
  DeleteSessionParams,
  ListSessionsQueryParams,
} from "@workspace/api-zod";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/sessions", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = ListSessionsQueryParams.safeParse(req.query);
  const userId = req.userId!;

  let query = db.select().from(debugSessionsTable).where(eq(debugSessionsTable.userId, userId));

  const sessions = await db
    .select()
    .from(debugSessionsTable)
    .where(
      and(
        eq(debugSessionsTable.userId, userId),
        params.success && params.data.language
          ? eq(debugSessionsTable.language, params.data.language)
          : undefined,
        params.success && params.data.status
          ? eq(debugSessionsTable.status, params.data.status)
          : undefined
      )
    )
    .orderBy(debugSessionsTable.createdAt);

  res.json(sessions);
});

router.post("/sessions", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const parsed = CreateSessionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [session] = await db
    .insert(debugSessionsTable)
    .values({ ...parsed.data, userId: req.userId!, status: "pending" })
    .returning();

  res.status(201).json(session);
});

router.get("/sessions/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = GetSessionParams.safeParse(req.params);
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
    .orderBy(desc(analysisResultsTable.createdAt), desc(analysisResultsTable.id));

  res.json({ ...session, analysis: analysis ?? null });
});

router.delete("/sessions/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const params = DeleteSessionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(debugSessionsTable)
    .where(
      and(eq(debugSessionsTable.id, params.data.id), eq(debugSessionsTable.userId, req.userId!))
    )
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
