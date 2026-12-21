import {
  API_METHODS,
  API_PATHS,
  API_V1_PREFIX,
  createProjectSchema,
  getProjectSchema,
  listProjectsSchema,
  projectListResponseSchema,
  projectResponseSchema,
  type CreateProjectInput,
  type GetProjectInput,
  type ListProjectsInput,
  type ProjectListResponse,
  type ProjectResponse,
} from "@afterimage/contracts";
import type { ApiTransport } from "./clientTransport";

export async function getProject(client: ApiTransport, input: GetProjectInput): Promise<ProjectResponse> {
  const parsed = getProjectSchema.parse(input);
  const query = new URLSearchParams({ projectId: parsed.projectId });
  const path = `${API_PATHS.projects.slice(API_V1_PREFIX.length)}?${query}`;
  return projectResponseSchema.parse(await client.request<unknown>(path));
}

export async function createProject(
  client: ApiTransport,
  input: CreateProjectInput,
): Promise<ProjectResponse> {
  const request = createProjectSchema.parse(input);
  const path = API_PATHS.projects.slice(API_V1_PREFIX.length);
  const response = await client.request<unknown>(path, {
    method: API_METHODS.Post,
    body: JSON.stringify(request),
  });
  return projectResponseSchema.parse(response);
}

export async function listProjects(
  client: ApiTransport,
  input: ListProjectsInput = {},
): Promise<ProjectListResponse> {
  const parsed = listProjectsSchema.parse(input);
  const query = new URLSearchParams({ limit: String(parsed.limit), offset: String(parsed.offset) });
  const path = `${API_PATHS.projects.slice(API_V1_PREFIX.length)}?${query}`;
  return projectListResponseSchema.parse(await client.request<unknown>(path));
}
