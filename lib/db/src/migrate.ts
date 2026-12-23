import { pool } from "./index";

// Run under a database lock so multiple instances can start safely.
export async function migrateDatabase(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(72491031)");
    await client.query(`CREATE TABLE IF NOT EXISTS app_migrations (
      version integer PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now()
    )`);
    const applied = await client.query("SELECT version FROM app_migrations WHERE version = 1");
    if (!applied.rowCount) {
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id serial PRIMARY KEY, email text NOT NULL UNIQUE,
          password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE TABLE IF NOT EXISTS debug_sessions (
          id serial PRIMARY KEY, user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          title text NOT NULL, language text NOT NULL, code text NOT NULL,
          error_message text NOT NULL, status text NOT NULL DEFAULT 'pending',
          created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE TABLE IF NOT EXISTS analysis_results (
          id serial PRIMARY KEY, session_id integer NOT NULL REFERENCES debug_sessions(id) ON DELETE CASCADE,
          root_cause text NOT NULL, fixed_code text NOT NULL, explanation text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS debug_sessions_user_created_idx ON debug_sessions(user_id, created_at DESC);
        CREATE INDEX IF NOT EXISTS analysis_results_session_created_idx ON analysis_results(session_id, created_at DESC);
        CREATE TABLE IF NOT EXISTS request_limits (
          key text PRIMARY KEY, window_start bigint NOT NULL, hits integer NOT NULL
        );
      `);
      await client.query("INSERT INTO app_migrations(version) VALUES (1)");
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
