import type { Request, Response, NextFunction } from "express";
import { pool } from "@workspace/db";

// Shared PostgreSQL counters apply across Render instances.
export function rateLimit(scope: string, max: number, seconds: number, perUser = false) {
  return async (req: Request & { userId?: number }, res: Response, next: NextFunction): Promise<void> => {
    const identity = perUser ? String(req.userId) : (req.ip ?? "unknown");
    const windowStart = Math.floor(Date.now() / (seconds * 1000)) * seconds;
    const key = `${scope}:${identity}:${windowStart}`;
    const result = await pool.query(
      `INSERT INTO request_limits(key, window_start, hits) VALUES ($1, $2, 1)
       ON CONFLICT (key) DO UPDATE SET hits = request_limits.hits + 1 RETURNING hits`,
      [key, windowStart],
    );
    if (Number(result.rows[0].hits) > max) {
      res.setHeader("Retry-After", String(Math.max(1, windowStart + seconds - Math.floor(Date.now() / 1000))));
      res.status(429).json({ error: "Too many requests. Please try again later." });
      return;
    }
    if (Math.random() < 0.01) {
      void pool.query("DELETE FROM request_limits WHERE window_start < $1", [Math.floor(Date.now() / 1000) - 86400]).catch(() => {});
    }
    next();
  };
}
