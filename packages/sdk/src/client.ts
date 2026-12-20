import {
  apiStatusSchema,
  identityResponseSchema,
  artifactResponseSchema,
  connectorListResponseSchema,
  checkConnectorSchema,
  connectorHealthResponseSchema,
  connectorResponseSchema,
  getSourceLineageSchema,
  listConnectorsSchema,
  recordArtifactSchema,
  registerConnectorSchema,
  registerSourceSchema,
  sourceListResponseSchema,
  sourceResponseSchema,
  sourceLineageResponseSchema,
  setLegalHoldSchema,
  searchVectorsSchema,
  searchVectorsResponseSchema,
} from "@afterimage/contracts";
import type {
  AuditEventListResponse,
  ApiStatus,
  IdentityResponse,
  ArtifactResponse,
  ConnectorListResponse,
  CheckConnectorInput,
  ConnectorHealthResponse,
  ConnectorResponse,
  CreateOrganizationInput,
  ListAuditEventsInput,
  GetSourceLineageInput,
  ListConnectorsInput,
  ListSourcesInput,
  RegisterConnectorInput,
  RecordArtifactInput,
  SearchVectorsInput,
  SearchVectorsResponse,
  ListTombstonesInput,
  DeletionResponse,
  DeletionExecutionResponse,
  DeletionExecutionStatusResponse,
  ExecuteDeletionInput,
  GetDeletionInput,
  GetDeletionExecutionInput,
  ListDeletionsInput,
  DeletionListResponse,
  DeletionScopePreviewResponse,
  GetReceiptInput,
  IdParamInput,
  IssueReceiptInput,
  ReceiptIntegrityResponse,
  RequestDeletionInput,
  SetLegalHoldInput,
  PreviewDeletionScopeInput,
  CheckResurrectionInput,
  ListResurrectionEventsInput,
  ListVerificationRunsInput,
  ResurrectionListResponse,
  CheckResurrectionResponse,
  ResolveResurrectionInput,
  CreateProjectInput,
  GetProjectInput,
  ListProjectsInput,
  ProjectListResponse,
  ProjectResponse,
  TombstoneListResponse,
  RegisterSourceInput,
  SourceListResponse,
  SourceResponse,
  SourceLineageResponse,
  RunVerificationInput,
  VerificationRunResponse,
  VerificationRunListResponse,
  OrganizationListResponse,
  OrganizationResponse,
} from "@afterimage/contracts";
import { API_METHODS, API_PATHS, API_V1_PREFIX } from "@afterimage/contracts";
import { ApiTransport, type ClientOptions } from "./clientTransport";
import { createOrganization, listOrganizations } from "./organizationClient";
import { listAuditEvents } from "./auditClient";
import { listTombstones } from "./tombstoneClient";
import { createProject as createProjectRequest, getProject as getProjectRequest, listProjects as listProjectsRequest } from "./projectClient";
import {
  checkResurrections as checkResurrectionsRequest,
  resolveResurrection as resolveResurrectionRequest,
  executeDeletion as executeDeletionRequest,
  getDeletionExecution as getDeletionExecutionRequest,
  getDeletion as getDeletionRequest,
  listDeletions as listDeletionsRequest,
  getReceipt as getReceiptRequest,
  getVerificationRun as getVerificationRunRequest,
  listVerificationRuns as listVerificationRunsRequest,
  issueReceipt as issueReceiptRequest,
  listResurrections as listResurrectionsRequest,
  requestDeletion as requestDeletionRequest,
  previewDeletionScope as previewDeletionScopeRequest,
  runVerification as runVerificationRequest,
} from "./lifecycleClient";

export class AfterimageClient extends ApiTransport {
  constructor(options: ClientOptions) { super(options); }
  createOrganization(input: CreateOrganizationInput): Promise<OrganizationResponse> {
    return createOrganization(this, input);
  }
  listOrganizations(): Promise<OrganizationListResponse> {
    return listOrganizations(this);
  }
  listAuditEvents(input?: ListAuditEventsInput): Promise<AuditEventListResponse> {
    return listAuditEvents(this, input);
  }
  listTombstones(input: ListTombstonesInput): Promise<TombstoneListResponse> {
    return listTombstones(this, input);
  }

  async getStatus(): Promise<ApiStatus> {
    const path = API_PATHS.status.slice(API_V1_PREFIX.length);
    return apiStatusSchema.parse(await this.request<unknown>(path));
  }
  async whoami(): Promise<IdentityResponse> {
    const path = API_PATHS.identity.slice(API_V1_PREFIX.length);
    return identityResponseSchema.parse(await this.request<unknown>(path));
  }
  createProject(input: CreateProjectInput): Promise<ProjectResponse> {
    return createProjectRequest(this, input);
  }
  getProject(input: GetProjectInput): Promise<ProjectResponse> {
    return getProjectRequest(this, input);
  }

  listProjects(input: ListProjectsInput = {}): Promise<ProjectListResponse> {
    return listProjectsRequest(this, input);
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

  async checkConnector(input: CheckConnectorInput): Promise<ConnectorHealthResponse> {
    const request = checkConnectorSchema.parse(input);
    const path = API_PATHS.connectorHealth.slice(API_V1_PREFIX.length);
    const response = await this.request<unknown>(path, {
      method: API_METHODS.Post,
      body: JSON.stringify(request),
    });
    return connectorHealthResponseSchema.parse(response);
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

  async searchVectors(input: SearchVectorsInput): Promise<SearchVectorsResponse> {
    const request = searchVectorsSchema.parse(input);
    const path = API_PATHS.vectorSearch.slice(API_V1_PREFIX.length);
    const response = await this.request<unknown>(path, {
      method: API_METHODS.Post,
      body: JSON.stringify(request),
    });
    return searchVectorsResponseSchema.parse(response);
  }

  async getSourceLineage(input: GetSourceLineageInput): Promise<SourceLineageResponse> {
    const parsed = getSourceLineageSchema.parse(input);
    const query = new URLSearchParams({ sourceId: parsed.sourceId });
    const path = `${API_PATHS.lineage.slice(API_V1_PREFIX.length)}?${query}`;
    return sourceLineageResponseSchema.parse(await this.request<unknown>(path));
  }

  requestDeletion(input: RequestDeletionInput): Promise<DeletionResponse> {
    return requestDeletionRequest(this, input);
  }

  previewDeletionScope(input: PreviewDeletionScopeInput): Promise<DeletionScopePreviewResponse> {
    return previewDeletionScopeRequest(this, input);
  }

  getDeletion(input: GetDeletionInput): Promise<DeletionResponse> {
    return getDeletionRequest(this, input);
  }

  listDeletions(input: ListDeletionsInput): Promise<DeletionListResponse> {
    return listDeletionsRequest(this, input);
  }

  executeDeletion(input: ExecuteDeletionInput): Promise<DeletionExecutionResponse> {
    return executeDeletionRequest(this, input);
  }

  getDeletionExecution(input: GetDeletionExecutionInput): Promise<DeletionExecutionStatusResponse> {
    return getDeletionExecutionRequest(this, input);
  }

  runVerification(input: RunVerificationInput): Promise<VerificationRunResponse> {
    return runVerificationRequest(this, input);
  }

  getVerificationRun(input: IdParamInput): Promise<VerificationRunResponse> {
    return getVerificationRunRequest(this, input);
  }
  listVerificationRuns(input: ListVerificationRunsInput): Promise<VerificationRunListResponse> {
    return listVerificationRunsRequest(this, input);
  }

  issueReceipt(input: IssueReceiptInput): Promise<ReceiptIntegrityResponse> {
    return issueReceiptRequest(this, input);
  }

  getReceipt(input: GetReceiptInput): Promise<ReceiptIntegrityResponse> {
    return getReceiptRequest(this, input);
  }

  checkResurrections(input: CheckResurrectionInput): Promise<CheckResurrectionResponse> {
    return checkResurrectionsRequest(this, input);
  }

  resolveResurrection(input: ResolveResurrectionInput): Promise<CheckResurrectionResponse> {
    return resolveResurrectionRequest(this, input);
  }

  listResurrections(input: ListResurrectionEventsInput): Promise<ResurrectionListResponse> {
    return listResurrectionsRequest(this, input);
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

  async setSourceLegalHold(input: SetLegalHoldInput): Promise<SourceResponse> {
    const request = setLegalHoldSchema.parse(input);
    const path = API_PATHS.sourceLegalHold.slice(API_V1_PREFIX.length);
    const response = await this.request<unknown>(path, {
      method: API_METHODS.Put,
      body: JSON.stringify(request),
    });
    return sourceResponseSchema.parse(response);
  }
}
