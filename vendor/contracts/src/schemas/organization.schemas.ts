import { z } from "zod";
import { LIMITS } from "../constants";
import { Role } from "../enums";

const organizationName = z.string().trim().min(1).max(LIMITS.nameMaxLength);

export const createOrganizationSchema = z.strictObject({ name: organizationName });
export const organizationViewSchema = z.strictObject({
  id: z.uuid(),
  name: organizationName,
  createdAt: z.string().datetime(),
  role: z.enum(Role),
});
export const organizationResponseSchema = z.strictObject({
  data: organizationViewSchema,
  requestId: z.string().min(1),
});
export const organizationListResponseSchema = z.strictObject({
  data: z.strictObject({ items: z.array(organizationViewSchema) }),
  requestId: z.string().min(1),
});
