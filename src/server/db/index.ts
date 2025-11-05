import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "@/env";
import * as schema from "@/server/db/schema";

declare global {
  var cachedDrizzle: ReturnType<typeof drizzle> | undefined;
  var cachedPool: Pool | undefined;
}

function getPool() {
  if (!global.cachedPool) {
    global.cachedPool = new Pool({ connectionString: env.DATABASE_URL });
  }

  return global.cachedPool;
}

export function getDb() {
  if (!global.cachedDrizzle) {
    global.cachedDrizzle = drizzle(getPool(), { schema });
  }

  return global.cachedDrizzle;
}

export type DbClient = ReturnType<typeof drizzle<typeof schema>>;
