import { AuditAction, Role, createOrganizationSchema } from "@afterimage/contracts";
import { parseInput } from "../../../validators";
import type { OrganizationUnitOfWork } from "../../../interfaces";
import type { AuditEvent, Organization } from "../../../models";
import type { Actor } from "../../../types";

type Dependencies = {
  organizationUnitOfWork: OrganizationUnitOfWork;
  ids: { next(): string };
  clock: { now(): Date };
};

export async function createOrganizationCommand(
  actor: Actor,
  input: unknown,
  dependencies: Dependencies,
) {
  const request = parseInput(createOrganizationSchema, input);
  const createdAt = dependencies.clock.now().toISOString();
  const organization: Organization = {
    id: dependencies.ids.next(),
    name: request.name,
    createdAt,
  };
  const membership = {
    organizationId: organization.id,
    userId: actor.userId,
    role: Role.Owner,
    createdAt,
  } as const;
  const auditEvent: AuditEvent = {
    id: dependencies.ids.next(),
    organizationId: organization.id,
    action: AuditAction.OrganizationCreated,
    actorId: actor.userId,
    subjectId: organization.id,
    requestId: actor.requestId,
    occurredAt: createdAt,
  };
  await dependencies.organizationUnitOfWork.create(organization, membership, auditEvent);
  return { ...organization, role: membership.role };
}
