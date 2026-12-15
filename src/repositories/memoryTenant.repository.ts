import { conflict, notFound } from "../errors";
import type { Filter, TenantRepository } from "../interfaces";
import type { TenantRecord } from "../models";
import type { Page, PageRequest } from "../types";

function matches<T>(record: T, filter: Filter<T> | undefined): boolean {
  if (!filter) return true;
  return Object.entries(filter).every(
    ([key, value]) => value === undefined || record[key as keyof T] === value,
  );
}

export function createMemoryTenantRepository<T extends TenantRecord>(
  table: Map<string, T>,
  entity: string,
): TenantRepository<T> {
  const scoped = (organizationId: string, filter?: Filter<T>) =>
    [...table.values()]
      .filter((record) => record.organizationId === organizationId && matches(record, filter))
      .map((record) => structuredClone(record));

  return {
    async insert(record) {
      if (table.has(record.id)) throw conflict(`${entity} already exists`);
      table.set(record.id, structuredClone(record));
    },
    async update(record) {
      const existing = table.get(record.id);
      if (!existing || existing.organizationId !== record.organizationId) throw notFound(entity);
      table.set(record.id, structuredClone(record));
    },
    async findById(organizationId, id) {
      const record = table.get(id);
      return record && record.organizationId === organizationId ? structuredClone(record) : null;
    },
    async findAll(organizationId, filter) {
      return scoped(organizationId, filter);
    },
    async list(organizationId, page: PageRequest, filter): Promise<Page<T>> {
      const records = scoped(organizationId, filter);
      const items = records.slice(page.offset, page.offset + page.limit);
      return { items, total: records.length, limit: page.limit, offset: page.offset };
    },
  };
}
