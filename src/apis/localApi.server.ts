import { createServer, type IncomingMessage } from "node:http";
import { randomUUID } from "node:crypto";
import { API_METHODS, HEADERS, LIMITS } from "../../packages/contracts/src/constants";
import { writeErrorResponse } from "../controllers/http.controller";
import { invalidJson, payloadTooLarge } from "../errors";
import { loadApiConfig } from "../configs";
import { routeApiRequestWithRuntime } from "./apiRuntime";
import { isAppError } from "../../packages/contracts/src/errors";

async function readRequestBody(request: IncomingMessage): Promise<string | undefined> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.byteLength;
    if (bytes > LIMITS.apiRequestBytesMax) throw payloadTooLarge();
    chunks.push(buffer);
  }
  return bytes ? Buffer.concat(chunks).toString("utf8") : undefined;
}

const server = createServer(async (incoming, outgoing) => {
  try {
    const headers = new Headers();
    for (const [key, value] of Object.entries(incoming.headers)) {
      if (Array.isArray(value)) headers.set(key, value.join(", "));
      else if (value) headers.set(key, value);
    }
    const candidateId = headers.get(HEADERS.requestId);
    const requestId = candidateId && candidateId.length <= 128 ? candidateId : randomUUID();
    headers.set(HEADERS.requestId, requestId);
    const method = incoming.method ?? API_METHODS.Get;
    const body = method === API_METHODS.Get || method === API_METHODS.Head
      ? undefined
      : await readRequestBody(incoming);
    const host = incoming.headers.host ?? "127.0.0.1";
    const request = new Request(`http://${host}${incoming.url ?? "/"}`, { method, headers, body });
    const response = await routeApiRequestWithRuntime(request, requestId);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers.entries()));
    outgoing.end(await response.text());
  } catch (error) {
    const requestId = randomUUID();
    const response = writeErrorResponse(
      isAppError(error) ? error : invalidJson(),
      requestId,
    );
    outgoing.writeHead(response.status, Object.fromEntries(response.headers.entries()));
    outgoing.end(await response.text());
  }
});

const { port } = loadApiConfig();
server.listen(port, "127.0.0.1", () => {
  console.log(`Afterimage API listening on http://127.0.0.1:${port}`);
});
