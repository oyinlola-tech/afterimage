import { eq } from "drizzle-orm";
import { users } from "../databases/schema";
import type { PostgresTransaction } from "../databases";

export async function findPostgresUser(
  transaction: PostgresTransaction,
  identitySubject: string,
): Promise<{ id: string } | null> {
  const rows = await transaction.select({ id: users.id }).from(users)
    .where(eq(users.identitySubject, identitySubject)).limit(1);
  return rows[0] ?? null;
}
