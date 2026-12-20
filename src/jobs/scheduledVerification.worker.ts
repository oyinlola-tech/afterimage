import { z } from "@afterimage/contracts";
import { forbidden } from "../errors";
import type { Clock, ConnectorProbe, IdGenerator, MembershipRepository, SourceProbe, VerificationUnitOfWork } from "../interfaces";
import { runVerificationCommand } from "../services/verification";

const scheduledVerificationSchema = z.strictObject({
  organizationId: z.uuid(),
  deletionId: z.uuid(),
  actorSubject: z.string().min(1).max(256),
});

type Dependencies = {
  memberships: MembershipRepository;
  verificationUnitOfWork: VerificationUnitOfWork;
  sourceProbe: SourceProbe;
  connectorProbe: ConnectorProbe;
  ids: IdGenerator;
  clock: Clock;
};

export async function runScheduledVerification(event: unknown, dependencies: Dependencies) {
  const input = scheduledVerificationSchema.parse(event);
  const membership = await dependencies.memberships.find(input.organizationId, input.actorSubject);
  if (!membership) throw forbidden();
  const run = await runVerificationCommand({
    organizationId: membership.organizationId,
    actorId: membership.userId,
    role: membership.role,
    requestId: dependencies.ids.next(),
  }, { deletionId: input.deletionId }, {
    unitOfWork: dependencies.verificationUnitOfWork,
    sourceProbe: dependencies.sourceProbe,
    connectorProbe: dependencies.connectorProbe,
    ids: dependencies.ids,
    clock: dependencies.clock,
  });
  return { runId: run.id, status: run.status };
}
