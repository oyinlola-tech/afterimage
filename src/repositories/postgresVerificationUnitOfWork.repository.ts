import { withTenantTransaction, type PostgresDatabase } from "../databases";
import { createPostgresConnectorRepository } from "./postgresConnector.repository";
import { createPostgresDeletionRepositories } from "./postgresDeletion.repository";
import { createPostgresSourceRepositories } from "./postgresCatalog.repository";
import { createPostgresVerificationRepository } from "./postgresVerification.repository";
import type { VerificationUnitOfWork } from "../interfaces";

export function createPostgresVerificationUnitOfWork(database: PostgresDatabase): VerificationUnitOfWork {
  return {
    transaction<T>(organizationId, work) {
      return withTenantTransaction(database, organizationId, (transaction) => {
        const catalog = createPostgresSourceRepositories(transaction);
        const deletion = createPostgresDeletionRepositories(transaction);
        return work({
          projects: catalog.projects,
          deletions: deletion.deletions,
          sources: catalog.sources,
          artifacts: catalog.artifacts,
          connectors: createPostgresConnectorRepository(transaction),
          verificationRuns: createPostgresVerificationRepository(transaction),
          auditEvents: catalog.auditEvents,
        });
      });
    },
  };
}
