import { artifactKindSchema } from "@afterimage/contracts";
import { createAuthenticatedClient } from "../lib/apiClient";

type ShowOptions = { json?: boolean };
type RecordOptions = {
  projectId: string;
  connectorId: string;
  kind: string;
  locator: string;
  parentArtifactId?: string[];
  json?: boolean;
};

export async function showLineage(sourceId: string, options: ShowOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getSourceLineage({ sourceId });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`${response.data.source.name} (${response.data.source.externalRef})`);
  for (const artifact of response.data.artifacts) {
    console.log(`${artifact.id}\t${artifact.kind}\t${artifact.locator}\tparents=${artifact.parentArtifactIds.join(",")}`);
  }
  console.log(`Found ${response.data.artifacts.length} derived artifacts.`);
}

export async function recordLineageArtifact(sourceId: string, options: RecordOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.recordArtifact({
    sourceId,
    projectId: options.projectId,
    connectorId: options.connectorId,
    kind: artifactKindSchema.parse(options.kind),
    locator: options.locator,
    parentArtifactIds: options.parentArtifactId,
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Recorded ${response.data.kind} artifact (${response.data.id}).`);
}
