import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConnectorCapability } from "../../packages/contracts/src";
import { inspectConnector } from "../../apps/cli/src/commands/connector.command";
import { routeApiRequest } from "../../src/routes";
import { API_FIXTURE_IDS as ids, createApiFixture } from "./fixtures";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  await Promise.all(temporaryDirectories.splice(0).map((directory) =>
    rm(directory, { recursive: true, force: true })));
});

async function configureCli(): Promise<void> {
  const directory = await mkdtemp(join(tmpdir(), "afterimage-connector-cli-"));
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

describe("CLI connector inspection", () => {
  it("reads connector metadata and capability declarations through the shared API", async () => {
    const fixture = await createApiFixture();
    await configureCli();
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) =>
      routeApiRequest(new Request(input, init), "request-cli-connector-01", fixture.dependencies));
    const output = vi.spyOn(console, "log").mockImplementation(() => undefined);

    await inspectConnector(ids.connector, { json: true });

    const result = JSON.parse(String(output.mock.calls[0]?.[0])) as { data: { id: string; capabilities: string[] } };
    expect(result.data.id).toBe(ids.connector);
    expect(result.data.capabilities).toEqual([ConnectorCapability.Delete]);
  });

  it("does not return a connector outside the selected project", async () => {
    const fixture = await createApiFixture();
    await configureCli();
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) =>
      routeApiRequest(new Request(input, init), "request-cli-connector-02", fixture.dependencies));

    await expect(inspectConnector("10000000-0000-4000-8000-000000000999", {}))
      .rejects.toThrow("Connector was not found in the selected project");
  });
});
