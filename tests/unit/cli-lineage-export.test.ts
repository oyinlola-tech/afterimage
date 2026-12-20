import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AfterimageClient } from "../../packages/sdk/src";
import { ArtifactKind } from "../../packages/contracts/src";
import { exportLineage, traceRegisteredLineage } from "../../apps/cli/src/commands/lineage.command";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS as ids, createApiFixture } from "./fixtures";
import { afterEach, describe, expect, it, vi } from "vitest";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  await Promise.all(temporaryDirectories.splice(0).map((directory) =>
    rm(directory, { recursive: true, force: true })));
});

async function configureCli(): Promise<void> {
  const directory = await mkdtemp(join(tmpdir(), "afterimage-lineage-export-"));
  temporaryDirectories.push(directory);
  const configPath = join(directory, "afterimage.config.json");
  await writeFile(configPath, JSON.stringify({
    version: 1,
    apiUrl: "https://api.test",
    organizationId: ids.organization,
    project: { name: "Synthetic project", id: ids.project },
  }));
  vi.stubEnv("AFTERIMAGE_CONFIG", configPath);
  vi.stubEnv("AFTERIMAGE_TOKEN", "synthetic-token");
}

describe("CLI lineage export", () => {
  it("exports only API-returned source and artifact metadata as escaped CSV", async () => {
    const fixture = await createApiFixture();
    await configureCli();
    const fetcher = async (input: RequestInfo | URL, init?: RequestInit) =>
      routeApiRequest(new Request(input, init), "request-cli-lineage-01", fixture.dependencies);
    const client = new AfterimageClient({
      baseUrl: "https://api.test",
      getAccessToken: async () => "synthetic-token",
      getOrganizationId: async () => ids.organization,
      fetcher,
    });
    await client.registerSource({
      projectId: ids.project,
      connectorId: ids.connector,
      name: "Synthetic source",
      externalRef: 'synthetic, "file"',
      fingerprintDigest: "a".repeat(64),
    });
    const artifact = await client.recordArtifact({
      projectId: ids.project,
      sourceId: ids.source,
      connectorId: ids.connector,
      kind: ArtifactKind.ParsedText,
      locator: "synthetic://employee-001/parsed",
    });
    vi.stubGlobal("fetch", fetcher);
    const output = vi.spyOn(console, "log").mockImplementation(() => undefined);

    await exportLineage(ids.source, {});

    const csv = String(output.mock.calls[0]?.[0]);
    expect(csv).toContain('"synthetic, ""file"""');
    expect(csv).toContain(`"${artifact.data.id}"`);
    expect(csv).toContain(`"${ids.source}"`);

    output.mockClear();
    await traceRegisteredLineage(ids.source, {});
    expect(output.mock.calls.map(([line]) => String(line)).join("\n"))
      .toContain(`${ArtifactKind.ParsedText}\t${artifact.data.id}\tparents=${ids.source}`);
  });
});
