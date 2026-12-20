import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { registerSource } from "../../apps/cli/src/commands/source.command";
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
  const directory = await mkdtemp(join(tmpdir(), "afterimage-source-cli-"));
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

describe("CLI source registration", () => {
  it("registers digest-only metadata through the shared API", async () => {
    const fixture = await createApiFixture();
    await configureCli();
    vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) =>
      routeApiRequest(new Request(input, init), "request-cli-source-01", fixture.dependencies));
    vi.spyOn(console, "log").mockImplementation(() => undefined);

    await registerSource({
      connectorId: ids.connector,
      name: "Synthetic source",
      externalRef: "fixture/cli-source-01",
      fingerprintDigest: "A".repeat(64),
    });

    const source = [...fixture.database.sources.values()][0];
    expect(source).toMatchObject({
      projectId: ids.project,
      connectorId: ids.connector,
      externalRef: "fixture/cli-source-01",
      fingerprintDigest: "a".repeat(64),
    });
    expect(source).not.toHaveProperty("contents");
  });

  it("rejects fingerprints that are not SHA-256 digests", async () => {
    await configureCli();

    await expect(registerSource({
      connectorId: ids.connector,
      name: "Synthetic source",
      externalRef: "fixture/invalid-digest",
      fingerprintDigest: "document contents",
    })).rejects.toThrow();
  });
});
