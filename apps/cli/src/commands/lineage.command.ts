import { artifactKindSchema } from "@afterimage/contracts";
import { createAuthenticatedClient } from "../lib/apiClient";

type ShowOptions = { json?: boolean };
type ExportOptions = { json?: boolean };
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

export async function exportLineage(sourceId: string, options: ExportOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getSourceLineage({ sourceId });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  const rows = [
    ["record_type", "id", "parent_ids", "kind", "reference"],
    ["source", response.data.source.id, "", "source_document", response.data.source.externalRef],
    ...response.data.artifacts.map((artifact) => [
      "artifact",
      artifact.id,
      artifact.parentArtifactIds.join(" "),
      artifact.kind,
      artifact.locator,
    ]),
  ];
  console.log(rows.map((row) => row.map(escapeCsvField).join(",")).join("\n"));
}

export async function traceRegisteredLineage(sourceId: string, options: ShowOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getSourceLineage({ sourceId });
  if (options.json) {
    console.log(JSON.stringify({ data: response.data }));
    return;
  }
  console.log(`${response.data.source.name} (${sourceId})`);
  for (const record of response.data.trace) {
    const artifact = response.data.artifacts.find(({ id }) => id === record.artifactId);
    if (!artifact) continue;
    console.log(`${"  ".repeat(record.depth - 1)}${artifact.kind}\t${artifact.id}\tparents=${record.parentIds.join(",")}`);
  }
  console.log(`Traced ${response.data.trace.length} registered descendant(s).`);
}

function escapeCsvField(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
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
