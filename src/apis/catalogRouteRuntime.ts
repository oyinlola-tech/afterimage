import { randomUUID } from "node:crypto";
import { loadAuthConfig } from "../configs/auth.config";
import { createPostgresDatabase } from "../databases";
import { createPostgresCatalogPorts } from "../repositories";
import { createCognitoAuthenticator } from "./cognitoAuthenticator";

export function createCatalogRouteRuntime() {
  const auth = loadAuthConfig();
  const { database } = createPostgresDatabase();
  const ports = createPostgresCatalogPorts(database);
  return {
    authenticator: createCognitoAuthenticator(auth.userPoolId, auth.appClientId),
    memberships: ports.memberships,
    unitOfWork: ports.unitOfWork,
    deletionUnitOfWork: ports.deletionUnitOfWork,
    ids: { next: randomUUID },
    clock: { now: () => new Date() },
  };
}
