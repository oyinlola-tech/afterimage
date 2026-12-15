import type { z } from "zod";
import type {
  ArtifactKind,
  ArtifactVerdict,
  AuditAction,
  DeletionStatus,
  ObservationOutcome,
  Role,
  ResurrectionDisposition,
  SystemKind,
  VerificationStatus,
} from "../enums";
import type * as schemas from "../schemas";

export type CreateOrganizationInput = z.infer<typeof schemas.createOrganizationSchema>;
export type AddMemberInput = z.infer<typeof schemas.addMemberSchema>;
export type CreateProjectInput = z.input<typeof schemas.createProjectSchema>;
export type ListProjectsInput = z.input<typeof schemas.listProjectsSchema>;
export type ListConnectorsInput = z.input<typeof schemas.listConnectorsSchema>;
export type RegisterSourceInput = z.infer<typeof schemas.registerSourceSchema>;
export type ListSourcesInput = z.input<typeof schemas.listSourcesSchema>;
export type RegisterConnectorInput = z.infer<typeof schemas.registerConnectorSchema>;
export type RecordArtifactInput = z.input<typeof schemas.recordArtifactSchema>;
export type GetSourceLineageInput = z.infer<typeof schemas.getSourceLineageSchema>;
export type RequestDeletionInput = z.infer<typeof schemas.requestDeletionSchema>;
export type GetDeletionInput = z.infer<typeof schemas.getDeletionSchema>;
export type RunVerificationInput = z.infer<typeof schemas.runVerificationSchema>;
export type IssueReceiptInput = z.infer<typeof schemas.issueReceiptSchema>;
export type SetLegalHoldInput = z.infer<typeof schemas.setLegalHoldSchema>;
export type CheckResurrectionInput = z.infer<typeof schemas.checkResurrectionSchema>;
export type ListResurrectionEventsInput = z.infer<typeof schemas.listResurrectionEventsSchema>;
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

export type Page<T> = { items: T[]; total: number; limit: number; offset: number };

export type OrganizationView = { id: string; name: string; createdAt: string };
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
  fingerprintDigest: string;
  disposition: ResurrectionDisposition;
  detectedAt: string;
};
export type AuditEventView = {
  id: string;
  action: AuditAction;
  actorId: string;
  subjectId: string;
  occurredAt: string;
};
