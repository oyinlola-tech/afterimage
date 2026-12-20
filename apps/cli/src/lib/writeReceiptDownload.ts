import { writeFile } from "node:fs/promises";
import type { ReceiptIntegrityResponse } from "@afterimage/contracts";

export async function writeReceiptDownload(
  outputPath: string,
  response: ReceiptIntegrityResponse,
): Promise<void> {
  await writeFile(outputPath, `${JSON.stringify(response, null, 2)}\n`, {
    flag: "wx",
    mode: 0o600,
  });
}
