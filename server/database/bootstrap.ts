import { sql } from "drizzle-orm";
import { useDb } from "./index";

let bootstrapped = false;

export async function ensureDatabaseSchema() {
  if (bootstrapped) return;
  const db = useDb();

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      payd_api_username TEXT,
      payd_api_password TEXT,
      payd_account_username TEXT,
      payd_integrator_id TEXT,
      is_initialized INTEGER DEFAULT 0 NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL
    )
  `);

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS auth_users (
      id TEXT PRIMARY KEY NOT NULL,
      tenant_id TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE
    )
  `);

  await db.run(sql`
    CREATE TABLE IF NOT EXISTS auth_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
    )
  `);

  const tryRun = async (statement: ReturnType<typeof sql>) => {
    try {
      await db.run(statement);
    } catch {
      // Column likely already exists.
    }
  };

  await tryRun(sql`ALTER TABLE users ADD COLUMN tenant_id TEXT`);
  await tryRun(sql`ALTER TABLE gigs ADD COLUMN tenant_id TEXT`);
  await tryRun(sql`ALTER TABLE milestones ADD COLUMN tenant_id TEXT`);
  await tryRun(sql`ALTER TABLE gig_transactions ADD COLUMN tenant_id TEXT`);
  await tryRun(sql`ALTER TABLE tenants ADD COLUMN is_initialized INTEGER DEFAULT 0 NOT NULL`);

  await db.run(sql`
    UPDATE tenants
    SET is_initialized = 1
    WHERE payd_api_username IS NOT NULL
      AND payd_api_password IS NOT NULL
      AND payd_account_username IS NOT NULL
  `);

  bootstrapped = true;
}
