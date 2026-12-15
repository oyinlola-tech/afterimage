import type { Role } from "../enums";

export type TenantContext = {
  readonly organizationId: string;
  readonly actorId: string;
  readonly role: Role;
  readonly requestId: string;
};

export type Actor = { readonly userId: string; readonly requestId: string };

export type Page<T> = { items: T[]; total: number; limit: number; offset: number };
export type PageRequest = { limit: number; offset: number };
