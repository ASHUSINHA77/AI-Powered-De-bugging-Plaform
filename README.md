# DebugAI

DebugAI stores debugging sessions and asks Gemini to explain errors and suggest corrected code.

## Deploy on Render

1. Create a GitHub repository for this folder and push its contents. Keep `.env` files and API keys out of Git.
2. In Render, choose **New > Blueprint** and connect the repository. Render reads `render.yaml` and provisions the web service and PostgreSQL database.
3. Enter `GEMINI_API_KEY` when prompted. Render generates `SESSION_SECRET` and supplies `DATABASE_URL` from the database.
4. Review service and database pricing before applying the Blueprint. Deploy and open the web service URL.
5. Check `/api/healthz`, register an account, create a session and run AI analysis.

The server runs the initial database migration at startup. Future schema changes should add a versioned migration in `lib/db/src/migrate.ts`. The migration requires permission to create tables and indexes.

## Local development

Install Node.js 24 and pnpm 11.25.0, then run `pnpm install --frozen-lockfile`.
Set `DATABASE_URL`, `GEMINI_API_KEY`, `SESSION_SECRET` and `PORT=5000` in your shell. Start the API with `pnpm --filter @workspace/api-server dev`.
For the frontend, set `PORT=5173` and `BASE_PATH=/` and run `pnpm --filter @workspace/debugai dev` in a second terminal. The Vite development proxy forwards `/api` to port 5000.

## Production notes

Submitted code and error messages are sent to Google Gemini when analysis is requested. Avoid submitting secrets or confidential code without appropriate authorization. Review provider data handling and set Google API quotas and billing alerts before inviting users.

The app uses PostgreSQL for shared request limits. Use a managed database with backups appropriate to your plan. Generated fixes should be reviewed before use.
