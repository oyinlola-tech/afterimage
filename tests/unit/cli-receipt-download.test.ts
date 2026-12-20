import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ReceiptIntegrityResponse } from "../../packages/contracts/src";
import { writeReceiptDownload } from "../../apps/cli/src/lib/writeReceiptDownload";
import { afterEach, describe, expect, it } from "vitest";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) =>
    rm(directory, { recursive: true, force: true })));
});

describe("CLI receipt download", () => {
  it("writes a private JSON response and refuses to overwrite the file", async () => {
    const directory = await mkdtemp(join(tmpdir(), "afterimage-receipt-download-"));
    temporaryDirectories.push(directory);
    const outputPath = join(directory, "receipt.json");
    const response: ReceiptIntegrityResponse = {
      data: {
        receipt: {
          id: "10000000-0000-4000-8000-000000000101",
          deletionId: "10000000-0000-4000-8000-000000000102",
          version: "3",
          payload: "{}",
          digest: "digest",
          signature: "signature",
          keyId: "synthetic-key",
          issuedAt: "2026-01-01T00:00:00.000Z",
        },
        digestValid: true,
        signatureValid: false,
      },
      requestId: "request-01",
    };

    await writeReceiptDownload(outputPath, response);

    expect(JSON.parse(await readFile(outputPath, "utf8"))).toEqual(response);
    await expect(stat(outputPath).then((file) => file.mode & 0o777)).resolves.toBe(0o600);
    await expect(writeReceiptDownload(outputPath, response)).rejects.toMatchObject({ code: "EEXIST" });
  });
});
