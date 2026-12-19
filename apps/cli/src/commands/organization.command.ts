import { createAuthenticatedClient } from "../lib/apiClient";

type OutputOptions = { json?: boolean };
type CreateOptions = OutputOptions & { name: string };

export async function listOrganizations(options: OutputOptions): Promise<void> {
  const { client } = await createAuthenticatedClient(false);
  const response = await client.listOrganizations();
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  if (!response.data.items.length) {
    console.log("No organizations found.");
    return;
  }
  for (const organization of response.data.items) {
    console.log(`${organization.id}\t${organization.name}\t${organization.role}`);
  }
}

export async function createOrganization(options: CreateOptions): Promise<void> {
  const { client } = await createAuthenticatedClient(false);
  const response = await client.createOrganization({ name: options.name });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Created organization ${response.data.name} (${response.data.id}).`);
  console.log(`Select it with: afterimage init --organization-id ${response.data.id}`);
}
