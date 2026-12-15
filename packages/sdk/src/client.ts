import { apiErrorSchema } from "../../contracts/src/errors";
import {
  apiStatusSchema,
  artifactResponseSchema,
  connectorListResponseSchema,
  connectorResponseSchema,
  createProjectSchema,
  deletionResponseSchema,
  getDeletionSchema,
  getSourceLineageSchema,
  listConnectorsSchema,
  listProjectsSchema,
  recordArtifactSchema,
  requestDeletionSchema,
  registerConnectorSchema,
  projectListResponseSchema,
  projectResponseSchema,
  registerSourceSchema,
  sourceListResponseSchema,
  sourceResponseSchema,
  sourceLineageResponseSchema,
} from "../../contracts/src/schemas";
import type {
  ApiStatus,
  ArtifactResponse,
  ConnectorListResponse,
  ConnectorResponse,
  CreateProjectInput,
  DeletionResponse,
  GetDeletionInput,
  GetSourceLineageInput,
  ListConnectorsInput,
  ListProjectsInput,
  ListSourcesInput,
  ProjectListResponse,
  ProjectResponse,
  RegisterConnectorInput,
  RecordArtifactInput,
  RequestDeletionInput,
  RegisterSourceInput,
  SourceListResponse,
  SourceResponse,
  SourceLineageResponse,
} from "../../contracts/src/types";
import {
  API_METHODS,
  API_PATHS,
  API_V1_PREFIX,
  HEADERS,
  HTTP_STATUS,
} from "../../contracts/src/constants";
import { AfterimageApiError, SDK_ERROR_CODES, SDK_ERROR_MESSAGES } from "./errors";

export type ClientOptions = {
  baseUrl: string;
  getAccessToken?: () => Promise<string | null>;
  getOrganizationId?: () => Promise<string | null>;
  fetcher?: typeof fetch;
  requestId?: () => string;
};

export class AfterimageClient {
  private readonly baseUrl: string;
  private readonly fetcher: typeof fetch;

  constructor(private readonly options: ClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.fetcher = options.fetcher ?? fetch;
  }

  async getStatus(): Promise<ApiStatus> {
    const path = API_PATHS.status.slice(API_V1_PREFIX.length);
    return apiStatusSchema.parse(await this.request<unknown>(path));
  }

  async createProject(input: CreateProjectInput): Promise<ProjectResponse> {
    const request = createProjectSchema.parse(input);
    const path = API_PATHS.projects.slice(API_V1_PREFIX.length);
    const response = await this.request<unknown>(path, {
      method: API_METHODS.Post,
      body: JSON.stringify(request),
    });
    return projectResponseSchema.parse(response);
  }

  async listProjects(input: ListProjectsInput = {}): Promise<ProjectListResponse> {
    const parsed = listProjectsSchema.parse(input);
    const query = new URLSearchParams({ limit: String(parsed.limit), offset: String(parsed.offset) });
    const path = `${API_PATHS.projects.slice(API_V1_PREFIX.length)}?${query}`;
    return projectListResponseSchema.parse(await this.request<unknown>(path));
  }

  async registerConnector(input: RegisterConnectorInput): Promise<ConnectorResponse> {
    const request = registerConnectorSchema.parse(input);
    const path = API_PATHS.connectors.slice(API_V1_PREFIX.length);
    const response = await this.request<unknown>(path, {
      method: API_METHODS.Post,
      body: JSON.stringify(request),
    });
    return connectorResponseSchema.parse(response);
  }

  async listConnectors(input: ListConnectorsInput): Promise<ConnectorListResponse> {
    const parsed = listConnectorsSchema.parse(input);
    const query = new URLSearchParams({
      projectId: parsed.projectId,
      limit: String(parsed.limit),
      offset: String(parsed.offset),
    });
    const path = `${API_PATHS.connectors.slice(API_V1_PREFIX.length)}?${query}`;
    return connectorListResponseSchema.parse(await this.request<unknown>(path));
  }

  async recordArtifact(input: RecordArtifactInput): Promise<ArtifactResponse> {
    const request = recordArtifactSchema.parse(input);
    const path = API_PATHS.artifacts.slice(API_V1_PREFIX.length);
    const response = await this.request<unknown>(path, {
      method: API_METHODS.Post,
      body: JSON.stringify(request),
    });
    return artifactResponseSchema.parse(response);
  }

  async getSourceLineage(input: GetSourceLineageInput): Promise<SourceLineageResponse> {
    const parsed = getSourceLineageSchema.parse(input);
    const query = new URLSearchParams({ sourceId: parsed.sourceId });
    const path = `${API_PATHS.lineage.slice(API_V1_PREFIX.length)}?${query}`;
    return sourceLineageResponseSchema.parse(await this.request<unknown>(path));
  }

  async requestDeletion(input: RequestDeletionInput): Promise<DeletionResponse> {
    const request = requestDeletionSchema.parse(input);
    const path = API_PATHS.deletions.slice(API_V1_PREFIX.length);
    const response = await this.request<unknown>(path, {
      method: API_METHODS.Post,
      body: JSON.stringify(request),
    });
    return deletionResponseSchema.parse(response);
  }

  async getDeletion(input: GetDeletionInput): Promise<DeletionResponse> {
    const parsed = getDeletionSchema.parse(input);
    const query = new URLSearchParams({ deletionId: parsed.deletionId });
    const path = `${API_PATHS.deletions.slice(API_V1_PREFIX.length)}?${query}`;
    return deletionResponseSchema.parse(await this.request<unknown>(path));
  }

  async registerSource(input: RegisterSourceInput): Promise<SourceResponse> {
    const request = registerSourceSchema.parse(input);
    const path = API_PATHS.sources.slice(API_V1_PREFIX.length);
    const response = await this.request<unknown>(path, {
      method: API_METHODS.Post,
      body: JSON.stringify(request),
    });
    return sourceResponseSchema.parse(response);
  }

  async listSources(input: ListSourcesInput = {}): Promise<SourceListResponse> {
    const query = new URLSearchParams();
    if (input.projectId) query.set("projectId", input.projectId);
    if (input.limit !== undefined) query.set("limit", String(input.limit));
    if (input.offset !== undefined) query.set("offset", String(input.offset));
    const queryString = query.toString();
    const path = `${API_PATHS.sources.slice(API_V1_PREFIX.length)}${queryString ? `?${queryString}` : ""}`;
    return sourceListResponseSchema.parse(await this.request<unknown>(path));
  }

  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set("accept", "application/json");
    headers.set("x-request-id", this.options.requestId?.() ?? crypto.randomUUID());
    if (init.body && !headers.has("content-type")) headers.set("content-type", "application/json");
    const token = await this.options.getAccessToken?.();
    if (token) headers.set("authorization", `Bearer ${token}`);
    const organizationId = await this.options.getOrganizationId?.();
    if (organizationId) headers.set(HEADERS.tenant, organizationId);
    const response = await this.fetcher(`${this.baseUrl}${API_V1_PREFIX}${path}`, { ...init, headers });
    if (response.status === HTTP_STATUS.NoContent) return undefined as T;
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = apiErrorSchema.safeParse(payload);
      throw new AfterimageApiError(
        response.status,
        parsed.success ? parsed.data.error.code : SDK_ERROR_CODES.UnexpectedResponse,
        parsed.success ? parsed.data.error.message : SDK_ERROR_MESSAGES.RequestFailed,
      );
    }
    return payload as T;
  }
}
