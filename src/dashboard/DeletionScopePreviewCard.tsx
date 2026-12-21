import type { DeletionScopePreviewResponse } from "@afterimage/contracts";
import { DASHBOARD_SCOPE_BLOCK_LABELS } from "../constants";

type Preview = DeletionScopePreviewResponse["data"];

export function DeletionScopePreviewCard({
  preview,
  loading,
  error,
  onRetry,
}: {
  preview: Preview | null;
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  if (loading) return <p className="console-muted" role="status">Calculating known deletion scope…</p>;
  if (error) {
    return (
      <div className="console-error-state">
        <p className="console-message is-error" role="alert">Scope preview unavailable: {error}</p>
        <button className="console-button is-quiet" onClick={onRetry} type="button">Retry scope preview</button>
      </div>
    );
  }
  if (!preview) return null;

  return (
    <section className="console-scope-preview" aria-labelledby="deletion-scope-preview-title">
      <div className="console-section-heading">
        <h3 id="deletion-scope-preview-title">Known deletion scope</h3>
        <span>{preview.artifactIds.length} source/artifact record(s)</span>
      </div>
      {preview.blockedReason && (
        <p className="console-message is-error" role="alert">
          {DASHBOARD_SCOPE_BLOCK_LABELS[preview.blockedReason]}
        </p>
      )}
      <ul className="console-scope-preview-list">
        <li className="console-record">
          <div><strong>Source document</strong><p>{preview.source.name} · {preview.source.externalRef}</p></div>
        </li>
        {preview.artifacts.map((artifact) => (
          <li className="console-record" key={artifact.id}>
            <div><strong>{artifact.kind}</strong><p>{artifact.locator}</p></div>
          </li>
        ))}
      </ul>
      <p className="console-muted">Scope includes registered descendants only. Unregistered copies and systems are outside this preview. The API recalculates scope when a request is recorded.</p>
    </section>
  );
}
