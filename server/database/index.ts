import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function useDb() {
  if (_db) return _db;

  const dbUrl = process.env.DB_FILE_NAME || "file:payd-gigz.db";
  _db = drizzle({ connection: { url: dbUrl }, schema });

  return _db;
}

export { schema };
