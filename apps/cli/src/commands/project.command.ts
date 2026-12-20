import { createAuthenticatedClient } from "../lib/apiClient";

type OutputOptions = { json?: boolean; limit?: string; offset?: string };
type CreateOptions = { name: string; description?: string; json?: boolean };

export async function inspectProject(projectId: string, options: { json?: boolean }): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.getProject({ projectId });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  const project = response.data;
  console.log(`${project.id}\t${project.name}\t${project.description}\t${project.createdAt}`);
}

export async function listProjects(options: OutputOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.listProjects({
    limit: options.limit === undefined ? undefined : Number(options.limit),
    offset: options.offset === undefined ? undefined : Number(options.offset),
  });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  if (response.data.items.length === 0) {
    console.log("No projects found.");
    return;
  }
  for (const project of response.data.items) console.log(`${project.id}\t${project.name}\t${project.description}`);
  console.log(`Showing ${response.data.items.length} of ${response.data.total} projects.`);
}

export async function createProject(options: CreateOptions): Promise<void> {
  const { client } = await createAuthenticatedClient();
  const response = await client.createProject({ name: options.name, description: options.description });
  if (options.json) {
    console.log(JSON.stringify(response));
    return;
  }
  console.log(`Created project ${response.data.name} (${response.data.id}).`);
}
