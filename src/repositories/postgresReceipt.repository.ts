import { and, eq } from "drizzle-orm";
import { withTenantTransaction, type PostgresDatabase, type PostgresTransaction } from "../databases";
import { deletionReceipts, deletionRequests } from "../databases/schema";
import type { Receipt } from "../models";
import type { ReceiptRepositories, ReceiptUnitOfWork, TenantRepository } from "../interfaces";
import { createPostgresDeletionRepositories } from "./postgresDeletion.repository";
import { createPostgresAuditRepository } from "./postgresAudit.repository";
import { createPostgresDeletionAttemptRepository } from "./postgresDeletionAttempt.repository";
import { createPostgresVerificationRepository } from "./postgresVerification.repository";
import { createPostgresConnectorRepository } from "./postgresConnector.repository";

type ReceiptPort = Pick<TenantRepository<Receipt>, "insert" | "findById" | "findAll">;

export function createPostgresReceiptUnitOfWork(database: PostgresDatabase): ReceiptUnitOfWork {
  return {
    transaction<T>(organizationId: string, work: (repositories: ReceiptRepositories) => Promise<T>) {
      return withTenantTransaction(database, organizationId, (transaction) =>
        work(createReceiptRepositories(transaction)));
    },
  };
}

function createReceiptRepositories(transaction: PostgresTransaction): ReceiptRepositories {
  const deletionRepositories = createPostgresDeletionRepositories(transaction);
  return {
    async lockDeletion(organizationId, deletionId) {
      await transaction.select({ id: deletionRequests.id }).from(deletionRequests).where(and(
        eq(deletionRequests.organizationId, organizationId),
        eq(deletionRequests.id, deletionId),
      )).for("update");
    },
    deletions: deletionRepositories.deletions,
    connectors: createPostgresConnectorRepository(transaction),
    deletionAttempts: createPostgresDeletionAttemptRepository(transaction),
    verificationRuns: createPostgresVerificationRepository(transaction),
    receipts: createPostgresReceiptRepository(transaction),
    auditEvents: createPostgresAuditRepository(transaction),
  };
}

function createPostgresReceiptRepository(transaction: PostgresTransaction): ReceiptPort {
  return {
    async insert(receipt) {
      await transaction.insert(deletionReceipts).values({
        id: receipt.id,
        organizationId: receipt.organizationId,
        deletionRequestId: receipt.deletionId,
        version: receipt.version,
        payload: receipt.payload,
        digest: receipt.digest,
        signature: receipt.signature,
        keyId: receipt.keyId,
        issuedAt: new Date(receipt.issuedAt),
      });
    },
    async findById(organizationId, id) {
      const rows = await transaction.select().from(deletionReceipts)
        .where(and(eq(deletionReceipts.organizationId, organizationId), eq(deletionReceipts.id, id))).limit(1);
      return rows[0] ? mapReceipt(rows[0]) : null;
    },
    async findAll(organizationId, filter) {
      const rows = await transaction.select().from(deletionReceipts).where(and(
        eq(deletionReceipts.organizationId, organizationId),
        filter?.deletionId ? eq(deletionReceipts.deletionRequestId, filter.deletionId) : undefined,
      ));
      return rows.map(mapReceipt);
    },
  };
}

function mapReceipt(row: typeof deletionReceipts.$inferSelect): Receipt {
  return {
    id: row.id,
    organizationId: row.organizationId,
    deletionId: row.deletionRequestId,
    version: row.version,
    payload: row.payload,
    digest: row.digest,
    signature: row.signature,
    keyId: row.keyId,
    issuedAt: row.issuedAt.toISOString(),
  };
}
