import { createHash } from "node:crypto";
import { ConnectorCapability, SystemKind } from "@afterimage/contracts";
import type { AfterimageClient } from "@afterimage/sdk";
import { createAuthenticatedClient } from "../lib/apiClient";
import {
  DEMO_ARTIFACTS,
  DEMO_CONNECTORS,
  DEMO_ORGANIZATION_NAME,
  DEMO_PROJECT_DESCRIPTION,
  DEMO_PROJECT_NAME,
  DEMO_SOURCE,
} from "../constants";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";

export async function seedDemoScenario(options: { json?: boolean }): Promise<void> {
  const { client: identityClient, config } = await createAuthenticatedClient(false);
  const organization = await identityClient.createOrganization({ name: DEMO_ORGANIZATION_NAME });
  const { client } = await createAuthenticatedClient(true, organization.data.id);
  const project = await client.createProject({
    name: DEMO_PROJECT_NAME,
    description: DEMO_PROJECT_DESCRIPTION,
  });
  const connectorIds = await createDemoConnectors(client, project.data.id);
  const source = await client.registerSource({
    projectId: project.data.id,
    connectorId: connectorIds.source,
    name: DEMO_SOURCE.name,
    externalRef: DEMO_SOURCE.externalRef,
    fingerprintDigest: createHash("sha256").update(DEMO_SOURCE.fingerprintInput).digest("hex"),
  });
  const artifactIds = new Map<string, string>();
  const artifactRecords: {
    name: string;
    id: string;
    kind: (typeof DEMO_ARTIFACTS)[number]["kind"];
    parentIds: string[];
  }[] = [];
  for (const artifact of DEMO_ARTIFACTS) {
    const parents = artifact.parents.map((key) => {
      const parentId = artifactIds.get(key);
      if (!parentId) throwCliError(CLI_ERROR_CODES.Unexpected, CLI_ERROR_MESSAGES.DemoGraphInvalid);
      return parentId;
    });
    const parentIds = parents.length ? parents : [source.data.id];
    const recorded = await client.recordArtifact({
      sourceId: source.data.id,
      projectId: project.data.id,
      connectorId: connectorIds[artifact.connector],
      kind: artifact.kind,
      locator: artifact.locator,
      parentArtifactIds: parentIds,
    });
    artifactIds.set(artifact.key, recorded.data.id);
    artifactRecords.push({
      name: artifact.name,
      id: recorded.data.id,
      kind: recorded.data.kind,
      parentIds,
    });
  }
  const result = {
    synthetic: true,
    organization: organization.data,
    project: project.data,
    source: source.data,
    artifacts: artifactRecords,
    simulation: "The vector connector is configured to retain artifacts on the first simulated attempt.",
    limits: "This seeds metadata only. Simulated attempts are not provider evidence; retrieval checks need configured probes.",
  };
  if (options.json) {
    console.log(JSON.stringify(result));
    return;
  }
  console.log(`Created synthetic organization ${organization.data.id}.`);
  console.log(`Created project ${project.data.id} with source employee-001 and ${artifactIds.size} lineage artifacts.`);
  for (const artifact of artifactRecords) {
    console.log(`${artifact.name}\t${artifact.kind}\t${artifact.id}\tparents=${artifact.parentIds.join(",")}`);
  }
  console.log("The vector connector is configured to retain artifacts on the first simulated attempt.");
  console.log(
    `Select it with: afterimage init --api-url ${config.apiUrl} --organization-id ${organization.data.id} --project-name "${DEMO_PROJECT_NAME}" --project-id ${project.data.id}`,
  );
  console.log("Simulation is not provider evidence. Configured retrieval probes are required for verification.");
}

async function createDemoConnectors(
  client: AfterimageClient,
  projectId: string,
): Promise<Record<keyof typeof DEMO_CONNECTORS, string>> {
  const register = (definition: (typeof DEMO_CONNECTORS)[keyof typeof DEMO_CONNECTORS]) =>
    client.registerConnector({
      projectId,
      name: definition.name,
      systemKind: SystemKind.Simulation,
      endpointRef: definition.endpointRef,
      capabilities: [ConnectorCapability.Delete],
    });
  const [source, pipeline, vector, search, cache] = await Promise.all([
    register(DEMO_CONNECTORS.source),
    register(DEMO_CONNECTORS.pipeline),
    register(DEMO_CONNECTORS.vector),
    register(DEMO_CONNECTORS.search),
    register(DEMO_CONNECTORS.cache),
  ]);
  return {
    source: source.data.id,
    pipeline: pipeline.data.id,
    vector: vector.data.id,
    search: search.data.id,
    cache: cache.data.id,
  };
}
