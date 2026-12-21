import type { z } from "zod";
import type {
  ArtifactKind,
  ArtifactVerdict,
  DeletionStatus,
  ObservationOutcome,
  Role,
  ResurrectionDisposition,
  ResurrectionResolution,
  SystemKind,
  ConnectorCapability,
  VerificationStatus,
} from "../enums";
import type * as schemas from "../schemas";

export type IdentityResponse = z.infer<typeof schemas.identityResponseSchema>;
export type GetProjectInput = z.infer<typeof schemas.getProjectSchema>;
export type CheckConnectorInput = z.infer<typeof schemas.checkConnectorSchema>;
export type ConnectorHealthResponse = z.infer<typeof schemas.connectorHealthResponseSchema>;
export type CreateOrganizationInput = z.infer<typeof schemas.createOrganizationSchema>;
export type ListAuditEventsInput = z.input<typeof schemas.listAuditEventsSchema>;
export type AuditEventListResponse = z.infer<typeof schemas.auditEventListResponseSchema>;
export type ListTombstonesInput = z.input<typeof schemas.listTombstonesSchema>;
export type TombstoneListResponse = z.infer<typeof schemas.tombstoneListResponseSchema>;
export type AddMemberInput = z.infer<typeof schemas.addMemberSchema>;
export type CreateProjectInput = z.input<typeof schemas.createProjectSchema>;
export type ListProjectsInput = z.input<typeof schemas.listProjectsSchema>;
export type ListConnectorsInput = z.input<typeof schemas.listConnectorsSchema>;
export type RegisterSourceInput = z.infer<typeof schemas.registerSourceSchema>;
export type ListSourcesInput = z.input<typeof schemas.listSourcesSchema>;
export type RegisterConnectorInput = z.input<typeof schemas.registerConnectorSchema>;
export type RecordArtifactInput = z.input<typeof schemas.recordArtifactSchema>;
export type SearchVectorsInput = z.input<typeof schemas.searchVectorsSchema>;
export type SearchVectorsResponse = z.infer<typeof schemas.searchVectorsResponseSchema>;
export type GetSourceLineageInput = z.infer<typeof schemas.getSourceLineageSchema>;
export type RequestDeletionInput = z.infer<typeof schemas.requestDeletionSchema>;
export type PreviewDeletionScopeInput = z.infer<typeof schemas.previewDeletionScopeSchema>;
export type DeletionScopePreviewResponse = z.infer<typeof schemas.deletionScopePreviewResponseSchema>;
export type GetDeletionInput = z.infer<typeof schemas.getDeletionSchema>;
export type ListDeletionsInput = z.input<typeof schemas.listDeletionsSchema>;
export type DeletionListResponse = z.infer<typeof schemas.deletionListResponseSchema>;
export type ExecuteDeletionInput = z.infer<typeof schemas.executeDeletionSchema>;
export type DeletionExecutionResponse = z.infer<typeof schemas.deletionExecutionResponseSchema>;
export type GetDeletionExecutionInput = z.infer<typeof schemas.getDeletionExecutionSchema>;
export type DeletionExecutionStatusResponse = z.infer<typeof schemas.deletionExecutionStatusResponseSchema>;
export type RunVerificationInput = z.infer<typeof schemas.runVerificationSchema>;
export type ListVerificationRunsInput = z.input<typeof schemas.listVerificationRunsSchema>;
export type VerificationRunResponse = z.infer<typeof schemas.verificationRunResponseSchema>;
export type VerificationRunListResponse = z.infer<typeof schemas.verificationRunListResponseSchema>;
export type IssueReceiptInput = z.infer<typeof schemas.issueReceiptSchema>;
export type GetReceiptInput = z.infer<typeof schemas.getReceiptSchema>;
export type ReceiptIntegrityResponse = z.infer<typeof schemas.receiptIntegrityResponseSchema>;
export type ReceiptPayload = z.infer<typeof schemas.receiptPayloadSchema>;
export type SetLegalHoldInput = z.infer<typeof schemas.setLegalHoldSchema>;
export type CheckResurrectionInput = z.infer<typeof schemas.checkResurrectionSchema>;
export type ListResurrectionEventsInput = z.input<typeof schemas.listResurrectionEventsSchema>;
export type ResolveResurrectionInput = z.infer<typeof schemas.resolveResurrectionSchema>;
export type IdParamInput = z.infer<typeof schemas.idParamSchema>;
export type PageInput = z.infer<typeof schemas.pageSchema>;
export type ApiStatus = z.infer<typeof schemas.apiStatusSchema>;
export type SourceResponse = z.infer<typeof schemas.sourceResponseSchema>;
export type SourceListResponse = z.infer<typeof schemas.sourceListResponseSchema>;
export type ProjectResponse = z.infer<typeof schemas.projectResponseSchema>;
export type ProjectListResponse = z.infer<typeof schemas.projectListResponseSchema>;
export type ConnectorResponse = z.infer<typeof schemas.connectorResponseSchema>;
export type ConnectorListResponse = z.infer<typeof schemas.connectorListResponseSchema>;
export type ArtifactResponse = z.infer<typeof schemas.artifactResponseSchema>;
export type SourceLineageResponse = z.infer<typeof schemas.sourceLineageResponseSchema>;
export type DeletionResponse = z.infer<typeof schemas.deletionResponseSchema>;
export type CheckResurrectionResponse = z.infer<typeof schemas.resurrectionCheckResponseSchema>;
export type ResurrectionListResponse = z.infer<typeof schemas.resurrectionListResponseSchema>;

export type Page<T> = { items: T[]; total: number; limit: number; offset: number };

export type OrganizationView = z.infer<typeof schemas.organizationViewSchema>;
export type OrganizationResponse = z.infer<typeof schemas.organizationResponseSchema>;
export type OrganizationListResponse = z.infer<typeof schemas.organizationListResponseSchema>;
export type MemberView = { organizationId: string; userId: string; role: Role };
export type ProjectView = { id: string; name: string; description: string; createdAt: string };
export type SourceView = {
  id: string;
  projectId: string;
  connectorId: string;
  name: string;
  externalRef: string;
  legalHold: boolean;
  deletedAt: string | null;
  createdAt: string;
};
export type ConnectorView = {
  id: string;
  projectId: string;
  name: string;
  systemKind: SystemKind;
  endpointRef: string;
  capabilities: ConnectorCapability[];
  createdAt: string;
};
export type ArtifactView = {
  id: string;
  projectId: string;
  sourceId: string;
  parentArtifactIds: string[];
  connectorId: string;
  kind: ArtifactKind;
  locator: string;
  createdAt: string;
};
export type ArtifactCheckView = {
  artifactId: string;
  connectorId: string | null;
  outcome: ObservationOutcome;
  verdict: ArtifactVerdict;
  observedAt: string;
};
export type DeletionView = {
  id: string;
  projectId: string;
  sourceId: string;
  status: DeletionStatus;
  reason: string;
  artifactIds: string[];
  checks: ArtifactCheckView[];
  requestedAt: string;
  completedAt: string | null;
};
export type ReceiptView = {
  id: string;
  deletionId: string;
  version: string;
  payload: string;
  digest: string;
  signature: string;
  keyId: string;
  issuedAt: string;
};
export type VerificationRunView = {
  id: string;
  projectId: string;
  deletionId: string;
  status: VerificationStatus;
  checks: ArtifactCheckView[];
  startedAt: string;
  completedAt: string;
};
export type ResurrectionView = {
  id: string;
  projectId: string;
  sourceId: string;
  tombstoneId: string;
  disposition: ResurrectionDisposition;
  detectedAt: string;
  resolution: ResurrectionResolution | null;
  resolvedAt: string | null;
};
export type AuditEventView = z.infer<typeof schemas.auditEventViewSchema>;
