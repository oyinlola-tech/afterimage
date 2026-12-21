import { z } from "zod";
import { AuditAction } from "../enums";
import { pageSchema } from "./api.schemas";

export const listAuditEventsSchema = pageSchema;
export const auditActionSchema = z.enum(AuditAction);
export const auditEventViewSchema = z.strictObject({
  id: z.uuid(),
  action: auditActionSchema,
  actorId: z.string().min(1),
  subjectId: z.uuid(),
  requestId: z.string().min(1),
  occurredAt: z.string().datetime(),
});
export const auditEventListResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(auditEventViewSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  }),
  requestId: z.string().min(1),
});
