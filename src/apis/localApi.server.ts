import { createServer, type IncomingMessage } from "node:http";
import { randomUUID } from "node:crypto";
import { HEADERS, LIMITS } from "../../packages/contracts/src/constants";
import { writeErrorResponse } from "../controllers/http.controller";
import { invalidJson, payloadTooLarge } from "../errors";
import { loadApiConfig } from "../configs";
import { routeApiRequestWithRuntime } from "./apiRuntime";

class RequestBodyTooLargeError extends Error {}

async function readRequestBody(request: IncomingMessage): Promise<string | undefined> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.byteLength;
    if (bytes > LIMITS.apiRequestBytesMax) throw new RequestBodyTooLargeError();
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
    const method = incoming.method ?? "GET";
    const body = method === "GET" || method === "HEAD" ? undefined : await readRequestBody(incoming);
    const host = incoming.headers.host ?? "127.0.0.1";
    const request = new Request(`http://${host}${incoming.url ?? "/"}`, { method, headers, body });
    const response = await routeApiRequestWithRuntime(request, requestId);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers.entries()));
    outgoing.end(await response.text());
  } catch (error) {
    const tooLarge = error instanceof RequestBodyTooLargeError;
    const requestId = randomUUID();
    const response = writeErrorResponse(
      tooLarge ? payloadTooLarge() : invalidJson(),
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
