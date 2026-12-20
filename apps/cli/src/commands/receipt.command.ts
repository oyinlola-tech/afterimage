import type { ReceiptIntegrityResponse } from "@afterimage/contracts";
import { createAuthenticatedClient } from "../lib/apiClient";
import { writeReceiptDownload } from "../lib/writeReceiptDownload";

type ReceiptOptions = { json?: boolean };

export async function issueReceipt(deletionId: string, options: ReceiptOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.issueReceipt({ deletionId });
  printReceipt(response, options);
}

export async function showReceipt(receiptId: string, options: ReceiptOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getReceipt({ receiptId });
  printReceipt(response, options);
}

export async function downloadReceipt(receiptId: string, options: { output: string }): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getReceipt({ receiptId });
  await writeReceiptDownload(options.output, response);
  console.log(`Downloaded receipt ${receiptId} to ${options.output}.`);
  console.log(`Digest: ${response.data.digestValid ? "valid" : "invalid"}`);
  console.log(`Signature: ${response.data.signatureValid ? "valid" : "invalid"}`);
}

function printReceipt(
  response: ReceiptIntegrityResponse,
  options: ReceiptOptions,
): void {
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  const { receipt, digestValid, signatureValid } = response.data;
  console.log(`Receipt ${receipt.id} for deletion ${receipt.deletionId}`);
  console.log(`Digest: ${digestValid ? "valid" : "invalid"}`);
  console.log(`Signature: ${signatureValid ? "valid" : "invalid"} (${receipt.keyId})`);
  console.log(`Issued: ${receipt.issuedAt}`);
}
