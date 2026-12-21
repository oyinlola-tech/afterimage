import { getPaginationRange } from "./pagination.utils";

export function RecordPagination({
  label,
  offset,
  total,
  limit,
  onChange,
}: {
  label: string;
  offset: number;
  total: number;
  limit: number;
  onChange: (offset: number) => void;
}) {
  const range = getPaginationRange(total, limit, offset);
  return (
    <nav className="console-pagination" aria-label={`${label} pages`}>
      <button
        className="console-button is-quiet"
        disabled={offset === 0}
        onClick={() => onChange(Math.max(0, offset - limit))}
        type="button"
      >
        Previous
      </button>
      <span>{range.start}–{range.end} of {range.total}</span>
      <button
        className="console-button is-quiet"
        disabled={offset + limit >= total}
        onClick={() => onChange(offset + limit)}
        type="button"
      >
        Next
      </button>
    </nav>
  );
}
