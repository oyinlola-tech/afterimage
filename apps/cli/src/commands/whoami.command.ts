import { createAuthenticatedClient } from "../lib/apiClient";

export async function whoami(options: { json?: boolean }): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.whoami();
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Subject: ${response.data.subject}\nOrganization: ${response.data.organizationId}\nRole: ${response.data.role}`);
}
