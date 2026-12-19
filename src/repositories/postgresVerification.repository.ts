import { and, asc, eq } from "drizzle-orm";
import {
  artifactVerdictSchema,
  observationOutcomeSchema,
  verificationStatusSchema,
} from "@afterimage/contracts";
import { VerificationProbeType } from "../enums";
import { requestFailed } from "../errors";
import type { PostgresTransaction } from "../databases";
import { verificationProbes, verificationResults, verificationRuns } from "../databases/schema";
import type { VerificationRun } from "../models";
import type { TenantRepository } from "../interfaces";

type VerificationRunPort = Pick<TenantRepository<VerificationRun>, "insert" | "findById" | "findAll">;

export function createPostgresVerificationRepository(transaction: PostgresTransaction): VerificationRunPort {
  return {
    async insert(run) {
      await transaction.insert(verificationRuns).values({
        id: run.id,
        organizationId: run.organizationId,
        projectId: run.projectId,
        sourceId: run.sourceId,
        deletionRequestId: run.deletionId,
        status: run.status,
        startedAt: new Date(run.startedAt),
        completedAt: new Date(run.completedAt),
      });
      for (const check of run.checks) {
        const [probe] = await transaction.insert(verificationProbes).values({
          organizationId: run.organizationId,
          verificationRunId: run.id,
          connectorId: check.connectorId,
          sourceId: check.artifactId === run.sourceId ? run.sourceId : null,
          artifactId: check.artifactId === run.sourceId ? null : check.artifactId,
          probeType: VerificationProbeType.RetrievalPresence,
          startedAt: new Date(run.startedAt),
          completedAt: new Date(check.observedAt),
        }).returning({ id: verificationProbes.id });
        if (!probe) throw requestFailed();
        await transaction.insert(verificationResults).values({
          organizationId: run.organizationId,
          probeId: probe.id,
          outcome: check.outcome,
          verdict: check.verdict,
          confidence: null,
          limitation: null,
          observedAt: new Date(check.observedAt),
        });
      }
    },
    async findById(organizationId, id) {
      return (await selectVerificationRuns(transaction, organizationId, { id }))[0] ?? null;
    },
    async findAll(organizationId, filter) {
      return selectVerificationRuns(transaction, organizationId, filter);
    },
  };
}

async function selectVerificationRuns(
  transaction: PostgresTransaction,
  organizationId: string,
  filter?: Partial<VerificationRun>,
): Promise<VerificationRun[]> {
  const rows = await transaction.select({
    run: verificationRuns,
    probe: verificationProbes,
    result: verificationResults,
  }).from(verificationRuns)
    .leftJoin(verificationProbes, and(
      eq(verificationProbes.organizationId, verificationRuns.organizationId),
      eq(verificationProbes.verificationRunId, verificationRuns.id),
    ))
    .leftJoin(verificationResults, and(
      eq(verificationResults.organizationId, verificationProbes.organizationId),
      eq(verificationResults.probeId, verificationProbes.id),
    ))
    .where(and(
      eq(verificationRuns.organizationId, organizationId),
      filter?.id ? eq(verificationRuns.id, filter.id) : undefined,
      filter?.deletionId ? eq(verificationRuns.deletionRequestId, filter.deletionId) : undefined,
    ))
    .orderBy(asc(verificationRuns.startedAt), asc(verificationRuns.id), asc(verificationResults.observedAt));
  const runs = new Map<string, VerificationRun>();
  for (const { run, probe, result } of rows) {
    let current = runs.get(run.id);
    if (!current) {
      current = {
        id: run.id,
        organizationId: run.organizationId,
        projectId: run.projectId,
        sourceId: run.sourceId,
        deletionId: run.deletionRequestId,
        status: verificationStatusSchema.parse(run.status),
        startedAt: run.startedAt.toISOString(),
        completedAt: run.completedAt.toISOString(),
        checks: [],
      };
      runs.set(run.id, current);
    }
    if (!probe || !result) continue;
    const artifactId = probe.sourceId ?? probe.artifactId;
    if (!artifactId) throw requestFailed();
    current.checks.push({
      artifactId,
      connectorId: probe.connectorId,
      outcome: observationOutcomeSchema.parse(result.outcome),
      verdict: artifactVerdictSchema.parse(result.verdict),
      observedAt: result.observedAt.toISOString(),
    });
  }
  return [...runs.values()];
}
