import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { featureApiUnavailable, forbidden, notFound } from "../../../errors";
import type { CatalogUnitOfWork, Clock, ConnectorHealthProvider } from "../../../interfaces";
import type { TenantContext } from "../../../types";
import { checkConnectorSchema, parseInput } from "../../../validators";

export async function checkConnectorQuery(
  context: TenantContext,
  input: unknown,
  dependencies: { unitOfWork: CatalogUnitOfWork; connectorHealth?: ConnectorHealthProvider; clock: Clock },
) {
  const request = parseInput(checkConnectorSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.ConnectorRead)) throw forbidden();
  const connector = await dependencies.unitOfWork.transaction(context.organizationId, (repositories) =>
    repositories.connectors.findById(context.organizationId, request.connectorId));
  if (!connector) throw notFound("Connector");
  if (!dependencies.connectorHealth) throw featureApiUnavailable();
  const status = await dependencies.connectorHealth.check(context.organizationId, connector);
  return { connectorId: connector.id, status, checkedAt: dependencies.clock.now().toISOString() };
}
