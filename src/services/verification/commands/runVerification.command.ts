import { evaluateVerification } from "../../../../packages/engine/src";
import { LIMITS, ROLE_PERMISSIONS } from "../../../constants";
import { ConnectorCapability } from "../../../enums";
import { AuditAction, ObservationOutcome, Permission } from "../../../enums";
import { ERROR_MESSAGES, forbidden, invalid, notFound } from "../../../errors";
import type { Clock, ConnectorProbe, IdGenerator, SourceProbe, VerificationUnitOfWork } from "../../../interfaces";
import type { Artifact, ArtifactCheck, Connector, Deletion, Source, VerificationRun } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, runVerificationSchema } from "../../../validators";

type Dependencies = {
  unitOfWork: VerificationUnitOfWork;
  sourceProbe: SourceProbe;
  connectorProbe: ConnectorProbe;
  ids: IdGenerator;
  clock: Clock;
};
type Scope = {
  deletion: Deletion;
  source: Source;
  artifacts: Map<string, Artifact>;
  connectors: Map<string, Connector>;
};

export async function runVerificationCommand(
  context: TenantContext,
  input: unknown,
  dependencies: Dependencies,
): Promise<VerificationRun> {
  const request = parseInput(runVerificationSchema, input);
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.VerificationRun)) throw forbidden();
  const scope = await loadScope(context, request.deletionId, dependencies.unitOfWork);
  if (!scope.deletion.artifactIds.includes(scope.source.id)) {
    throw invalid(ERROR_MESSAGES.VerificationScopeMissingIdentity);
  }
  if (scope.deletion.artifactIds.length > LIMITS.verificationScopeMax) {
    throw invalid(ERROR_MESSAGES.VerificationScopeTooLarge);
  }

  const startedAt = dependencies.clock.now().toISOString();
  const observations: { artifactId: string; outcome: ObservationOutcome }[] = [];
  const observedAtByArtifact = new Map<string, string>();
  for (const artifactId of scope.deletion.artifactIds) {
    const outcome = artifactId === scope.source.id
      ? await observeSource(context, scope.source, scope.connectors.get(scope.source.connectorId), dependencies.sourceProbe)
      : await observeArtifact(context, artifactId, scope, dependencies.connectorProbe);
    observations.push({ artifactId, outcome });
    observedAtByArtifact.set(artifactId, dependencies.clock.now().toISOString());
  }
  const evaluated = evaluateVerification(scope.deletion.artifactIds, observations);
  const completedAt = dependencies.clock.now().toISOString();
  const checks: ArtifactCheck[] = evaluated.checks.map((check) => ({
    ...check,
    connectorId: scope.artifacts.get(check.artifactId)?.connectorId
      ?? (check.artifactId === scope.source.id ? scope.source.connectorId : null),
    observedAt: observedAtByArtifact.get(check.artifactId) ?? completedAt,
  }));
  const run: VerificationRun = {
    id: dependencies.ids.next(),
    organizationId: context.organizationId,
    projectId: scope.deletion.projectId,
    sourceId: scope.source.id,
    deletionId: scope.deletion.id,
    status: evaluated.status,
    checks,
    startedAt,
    completedAt,
  };
  await persistRun(context, scope.deletion, run, dependencies);
  return run;
}

async function loadScope(context: TenantContext, deletionId: string, unitOfWork: VerificationUnitOfWork): Promise<Scope> {
  return unitOfWork.transaction(context.organizationId, async (repositories) => {
    const deletion = await repositories.deletions.findById(context.organizationId, deletionId);
    if (!deletion) throw notFound("Deletion request");
    const source = (await repositories.sources.findAll(context.organizationId, { id: deletion.sourceId }))[0];
    if (!source) throw notFound("Source");
    const artifacts = await repositories.artifacts.findAll(context.organizationId, {
      sourceId: source.id,
      projectId: deletion.projectId,
    });
    const connectorIds = [...new Set([source.connectorId, ...artifacts.map((artifact) => artifact.connectorId)])];
    const connectors = (await Promise.all(connectorIds.map((id) =>
      repositories.connectors.findById(context.organizationId, id),
    ))).filter((connector): connector is Connector => connector !== null);
    return {
      deletion,
      source,
      artifacts: new Map(artifacts.map((artifact) => [artifact.id, artifact])),
      connectors: new Map(connectors.map((connector) => [connector.id, connector])),
    };
  });
}

async function observeSource(
  context: TenantContext,
  source: Source,
  connector: Connector | undefined,
  probe: SourceProbe,
) {
  if (!connector) return ObservationOutcome.Unreachable;
  if (!connector.capabilities.includes(ConnectorCapability.Verify)) return ObservationOutcome.Unreachable;
  try {
    return await probe.observe({ organizationId: context.organizationId, source, connector });
  } catch {
    return ObservationOutcome.Unreachable;
  }
}

async function observeArtifact(
  context: TenantContext,
  artifactId: string,
  scope: Scope,
  probe: ConnectorProbe,
) {
  const artifact = scope.artifacts.get(artifactId);
  const connector = artifact ? scope.connectors.get(artifact.connectorId) : undefined;
  if (!artifact || !connector) return ObservationOutcome.Unreachable;
  if (!connector.capabilities.includes(ConnectorCapability.Verify)) return ObservationOutcome.Unreachable;
  try {
    return await probe.observe({ organizationId: context.organizationId, connector, artifact });
  } catch {
    return ObservationOutcome.Unreachable;
  }
}

async function persistRun(
  context: TenantContext,
  deletion: Deletion,
  run: VerificationRun,
  dependencies: Dependencies,
): Promise<void> {
  await dependencies.unitOfWork.transaction(context.organizationId, async (repositories) => {
    const current = await repositories.deletions.findById(context.organizationId, deletion.id);
    if (!current) throw notFound("Deletion request");
    await repositories.verificationRuns.insert(run);
    await repositories.deletions.update({
      ...current,
      status: run.status,
      checks: run.checks,
      completedAt: run.completedAt,
    });
    await repositories.auditEvents.insert({
      id: dependencies.ids.next(),
      organizationId: context.organizationId,
      action: AuditAction.VerificationCompleted,
      actorId: context.actorId,
      subjectId: run.id,
      requestId: context.requestId,
      occurredAt: run.completedAt,
    });
  });
}
