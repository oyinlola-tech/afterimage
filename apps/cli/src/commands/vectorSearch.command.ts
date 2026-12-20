import { readFile, stat } from "node:fs/promises";
import { LIMITS, searchVectorsSchema } from "@afterimage/contracts";
import { createAuthenticatedClient } from "../lib/apiClient";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";

export async function searchVectors(connectorId: string, options: {
  embeddingFile: string; limit?: string; json?: boolean;
}): Promise<void> {
  const file = await stat(options.embeddingFile);
  if (!file.isFile() || file.size > LIMITS.apiRequestBytesMax) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.InvalidEmbeddingFile);
  }
  const content = await readFile(options.embeddingFile, "utf8");
  let embedding: unknown;
  try {
    embedding = JSON.parse(content);
  } catch {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.InvalidEmbeddingFile);
  }
  const input = searchVectorsSchema.parse({
    connectorId, embedding, limit: options.limit === undefined ? undefined : Number(options.limit),
  });
  const { client } = await createAuthenticatedClient();
  const response = await client.searchVectors(input);
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  for (const match of response.data) console.log(`${match.locator}\t${match.score}`);
  console.log(`Returned ${response.data.length} match(es).`);
}
