import express, { type Express, type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "node:path";
import router from "./routes";
import { logger } from "./lib/logger";
import { isProduction } from "./lib/config";

const app: Express = express();
app.disable("x-powered-by");
if (isProduction) app.set("trust proxy", 1);
app.use(pinoHttp({ logger, serializers: {
  req(req) { return { id: req.id, method: req.method, url: req.url?.split("?")[0] }; },
  res(res) { return { statusCode: res.statusCode }; },
} }));
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
if (!isProduction) app.use(cors({ origin: ["http://localhost:5173", "http://localhost:8081"] }));
app.use(express.json({ limit: "256kb" }));
app.use(express.urlencoded({ extended: true, limit: "256kb" }));
app.use("/api", router);
app.use("/api", (_req, res) => { res.status(404).json({ error: "Not found" }); });
if (isProduction) {
  const publicDir = path.resolve(process.cwd(), "artifacts/debugai/dist/public");
  app.use(express.static(publicDir));
  app.get("/{*path}", (_req, res) => { res.sendFile(path.join(publicDir, "index.html")); });
}
app.use((err: Error & { status?: number; type?: string }, req: Request, res: Response, _next: NextFunction) => {
  req.log.error({ err }, "Request failed");
  const status = err.status && err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).json({ error: status === 500 ? "Internal server error" : "Invalid request" });
});
export default app;
