import app from "./app";
import { logger } from "./lib/logger";
import { validateConfig } from "./lib/config";
import { migrateDatabase, pool } from "@workspace/db";

async function start(): Promise<void> {
  validateConfig();
  const port = Number(process.env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("A valid PORT is required");
  await migrateDatabase();
  const server = app.listen(port, "0.0.0.0", () => logger.info({ port }, "Server listening"));
  const shutdown = () => {
    server.close(() => { void pool.end().finally(() => process.exit(0)); });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}
void start().catch((err) => { logger.error({ err }, "Startup failed"); process.exit(1); });
