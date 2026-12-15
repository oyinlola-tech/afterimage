import { evaluateVerification } from "../../../../packages/engine/src";
import { LIMITS, ROLE_PERMISSIONS } from "../../../constants";
import { AuditAction, ObservationOutcome, Permission } from "../../../enums";
import { forbidden, invalid, notFound } from "../../../errors";
import type { Clock, ConnectorProbe, IdGenerator, SourceProbe, UnitOfWork } from "../../../interfaces";
import type { Artifact, ArtifactCheck, Connector, Deletion, Source, VerificationRun } from "../../../models";
import type { TenantContext } from "../../../types";
import { parseInput, runVerificationSchema } from "../../../validators";

type Dependencies = {
  unitOfWork: UnitOfWork;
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
    throw invalid("Verification scope must include the source identity");
  }
  if (scope.deletion.artifactIds.length > LIMITS.verificationScopeMax) {
    throw invalid("Verification scope exceeds the configured maximum");
  }

  const startedAt = dependencies.clock.now().toISOString();
  const observations: { artifactId: string; outcome: ObservationOutcome }[] = [];
  const observedAtByArtifact = new Map<string, string>();
  for (const artifactId of scope.deletion.artifactIds) {
    const outcome = artifactId === scope.source.id
      ? await observeSource(context, scope.source, dependencies.sourceProbe)
      : await observeArtifact(context, artifactId, scope, dependencies.connectorProbe);
    observations.push({ artifactId, outcome });
    observedAtByArtifact.set(artifactId, dependencies.clock.now().toISOString());
  }
  const evaluated = evaluateVerification(scope.deletion.artifactIds, observations);
  const completedAt = dependencies.clock.now().toISOString();
  const checks: ArtifactCheck[] = evaluated.checks.map((check) => ({
    ...check,
    connectorId: scope.artifacts.get(check.artifactId)?.connectorId ?? null,
    observedAt: observedAtByArtifact.get(check.artifactId) ?? completedAt,
  }));
  const run: VerificationRun = {
    id: dependencies.ids.next(),
    organizationId: context.organizationId,
    projectId: scope.deletion.projectId,
    deletionId: scope.deletion.id,
    status: evaluated.status,
    checks,
    startedAt,
    completedAt,
  };
  await persistRun(context, scope.deletion, run, dependencies);
  return run;
}

async function loadScope(context: TenantContext, deletionId: string, unitOfWork: UnitOfWork): Promise<Scope> {
  return unitOfWork.transaction(context.organizationId, async (repositories) => {
    const deletion = await repositories.deletions.findById(context.organizationId, deletionId);
    if (!deletion) throw notFound("Deletion request");
    const source = await repositories.sources.findById(context.organizationId, deletion.sourceId);
    if (!source) throw notFound("Source");
    const artifacts = await repositories.artifacts.findAll(context.organizationId, {
      sourceId: source.id,
      projectId: deletion.projectId,
    });
    const connectors = await repositories.connectors.findAll(context.organizationId, {
      projectId: deletion.projectId,
    });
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
  probe: SourceProbe,
) {
  try {
    return await probe.observe({ organizationId: context.organizationId, source });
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
