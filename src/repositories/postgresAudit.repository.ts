import { count, desc, eq } from "drizzle-orm";
import { auditActionSchema } from "@afterimage/contracts";
import { auditEvents, users } from "../databases/schema";
import type { PostgresTransaction } from "../databases";
import type { TenantRepository } from "../interfaces";
import type { AuditEvent } from "../models";
import type { Page, PageRequest } from "../types";
import { notFound } from "../errors";
import { findPostgresUser } from "./postgresIdentity.repository";

export function createPostgresAuditRepository(
  transaction: PostgresTransaction,
): Pick<TenantRepository<AuditEvent>, "insert" | "list"> {
  return {
    async insert(event) {
      const actor = await findPostgresUser(transaction, event.actorId);
      if (!actor) throw notFound("User identity");
      await transaction.insert(auditEvents).values({
        id: event.id,
        organizationId: event.organizationId,
        actorId: actor.id,
        action: event.action,
        subjectId: event.subjectId,
        requestId: event.requestId,
        occurredAt: new Date(event.occurredAt),
      });
    },
    async list(organizationId: string, page: PageRequest): Promise<Page<AuditEvent>> {
      const [rows, [summary]] = await Promise.all([
        transaction.select({ event: auditEvents, actorSubject: users.identitySubject })
          .from(auditEvents).innerJoin(users, eq(auditEvents.actorId, users.id))
          .where(eq(auditEvents.organizationId, organizationId))
          .orderBy(desc(auditEvents.occurredAt), desc(auditEvents.id))
          .limit(page.limit).offset(page.offset),
        transaction.select({ total: count() }).from(auditEvents)
          .innerJoin(users, eq(auditEvents.actorId, users.id))
          .where(eq(auditEvents.organizationId, organizationId)),
      ]);
      return {
        items: rows.map(({ event, actorSubject }) => ({
          id: event.id,
          organizationId: event.organizationId,
          action: auditActionSchema.parse(event.action),
          actorId: actorSubject,
          subjectId: event.subjectId,
          requestId: event.requestId,
          occurredAt: event.occurredAt.toISOString(),
        })),
        total: summary?.total ?? 0,
        limit: page.limit,
        offset: page.offset,
      };
    },
  };
}
