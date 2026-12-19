import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { Pool } from "pg";
import { loadDatabaseConfig } from "../configs";
import * as schema from "./schema";

export function createPostgresDatabase() {
  const config = loadDatabaseConfig();
  const pool = new Pool({
    connectionString: config.url,
    max: config.poolMax,
    ssl: config.ssl,
    application_name: "afterimage-api",
  });
  return { pool, database: drizzle(pool, { schema }), environment: config.environment };
}

export type PostgresDatabase = ReturnType<typeof createPostgresDatabase>["database"];
export type PostgresTransaction = Parameters<Parameters<PostgresDatabase["transaction"]>[0]>[0];

export async function withTenantTransaction<T>(
  database: PostgresDatabase,
  organizationId: string,
  work: (transaction: PostgresTransaction) => Promise<T>,
): Promise<T> {
  return database.transaction(async (transaction) => {
    await transaction.execute(sql`select set_config('app.organization_id', ${organizationId}, true)`);
    return work(transaction);
  }) as Promise<T>;
}
