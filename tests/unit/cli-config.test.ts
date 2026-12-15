import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { configSchema, loadConfig, saveConfig } from "../../apps/cli/src/config/cli.config";

const temporaryDirectories: string[] = [];

async function createDirectory(): Promise<string> {
  const path = await mkdtemp(join(tmpdir(), "afterimage-cli-"));
  temporaryDirectories.push(path);
  return path;
}

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((path) => rm(path, { recursive: true, force: true })));
});

describe("CLI project configuration", () => {
  it("writes a validated private config and applies the API URL environment override", async () => {
    const directory = await createDirectory();
    const path = join(directory, "afterimage.config.json");
    const config = { version: 1 as const, apiUrl: "https://api.example.test", project: { name: "Synthetic demo" } };
    await saveConfig(path, config);
    const loaded = await loadConfig({
      AFTERIMAGE_CONFIG: path,
      AFTERIMAGE_API_URL: "http://localhost:4000",
      AFTERIMAGE_ORGANIZATION_ID: "10000000-0000-4000-8000-000000000101",
    });
    expect(loaded.apiUrl).toBe("http://localhost:4000");
    expect(loaded.organizationId).toBe("10000000-0000-4000-8000-000000000101");
    expect(JSON.parse(await readFile(path, "utf8"))).toEqual(config);
    expect((await stat(path)).mode & 0o777).toBe(0o600);
  });

  it("rejects unrecognized configuration keys", () => {
    expect(() => configSchema.parse({ version: 1, apiUrl: "https://api.example.test", project: { name: "x" }, token: "secret" }))
      .toThrow();
  });
});
