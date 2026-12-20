export type PaginationRange = { start: number; end: number; total: number };

export function getPaginationRange(total: number, limit: number, offset: number): PaginationRange {
  return {
    start: total === 0 ? 0 : Math.min(offset + 1, total),
    end: Math.min(offset + limit, total),
    total,
  };
}
