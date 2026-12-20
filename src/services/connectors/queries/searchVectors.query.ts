import { CONTROLLED_RETRIEVAL_ENDPOINT } from "@afterimage/contracts";
import { ROLE_PERMISSIONS } from "../../../constants";
import { ConnectorCapability, Permission, SystemKind } from "../../../enums";
import { ERROR_MESSAGES, featureApiUnavailable, forbidden, invalid, notFound } from "../../../errors";
import type { CatalogUnitOfWork, VectorSearchProvider } from "../../../interfaces";
import type { TenantContext } from "../../../types";
import { parseInput, searchVectorsSchema } from "../../../validators";

export async function searchVectorsQuery(
  context: TenantContext,
  input: unknown,
  dependencies: { unitOfWork: CatalogUnitOfWork; vectorSearch?: VectorSearchProvider },
) {
  const request = parseInput(searchVectorsSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.VerificationRun)) throw forbidden();
  if (!dependencies.vectorSearch) throw featureApiUnavailable();
  const connector = await dependencies.unitOfWork.transaction(context.organizationId, (repositories) =>
    repositories.connectors.findById(context.organizationId, request.connectorId));
  if (!connector) throw notFound("Connector");
  if (connector.systemKind !== SystemKind.VectorIndex || connector.endpointRef !== CONTROLLED_RETRIEVAL_ENDPOINT
    || !connector.capabilities.includes(ConnectorCapability.Verify)) {
    throw invalid(ERROR_MESSAGES.ControlledVectorScope);
  }
  return dependencies.vectorSearch.search(context.organizationId, connector, request.embedding, request.limit);
}
