import { createAuthenticatedClient } from "../lib/apiClient";

type AuditOptions = { limit?: string; offset?: string; json?: boolean };

export async function listAuditEvents(options: AuditOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.listAuditEvents({
    ...(options.limit ? { limit: options.limit } : {}),
    ...(options.offset ? { offset: options.offset } : {}),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  if (response.data.items.length === 0) {
    console.log("No audit events found.");
    return;
  }
  for (const event of response.data.items) {
    console.log(`${event.occurredAt}\t${event.action}\t${event.subjectId}\t${event.requestId}`);
  }
}
