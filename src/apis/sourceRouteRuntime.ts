import { randomUUID } from "node:crypto";
import { loadAuthConfig } from "../configs/auth.config";
import { createPostgresDatabase } from "../databases";
import { createPostgresSourceRegistrationPorts } from "../repositories";
import { createCognitoAuthenticator } from "./cognitoAuthenticator";

export function createSourceRouteRuntime() {
  const auth = loadAuthConfig();
  const { database } = createPostgresDatabase();
  const ports = createPostgresSourceRegistrationPorts(database);
  return {
    authenticator: createCognitoAuthenticator(auth.userPoolId, auth.appClientId),
    memberships: ports.memberships,
    unitOfWork: ports.unitOfWork,
    ids: { next: randomUUID },
    clock: { now: () => new Date() },
  };
}
