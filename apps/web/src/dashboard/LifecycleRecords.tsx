import type {
  DeletionExecutionStatusResponse,
  DeletionListResponse,
  ResurrectionListResponse,
  TombstoneListResponse,
} from "@afterimage/contracts";
import { DeletionRequestRecord } from "./DeletionRequestRecord";

type Deletion = DeletionListResponse["data"]["items"][number];
type Tombstone = TombstoneListResponse["data"]["items"][number];
type Resurrection = ResurrectionListResponse["data"]["items"][number];
type Attempt = DeletionExecutionStatusResponse["data"]["items"][number];

export function LifecycleRecords({
  deletions,
  tombstones,
  resurrections,
  executionHistory,
  busyId,
  onExecute,
  onRetry,
  onVerify,
  onReceipt,
  onRefreshExecution,
}: {
  deletions: Deletion[] | null;
  tombstones: Tombstone[] | null;
  resurrections: Resurrection[] | null;
  executionHistory: Record<string, Attempt[] | null>;
  busyId: string;
  onExecute: (deletionId: string) => void;
  onRetry: (deletionId: string, scopeKeys: string[]) => void;
  onVerify: (deletionId: string) => void;
  onReceipt: (deletionId: string) => void;
  onRefreshExecution: (deletionId: string) => void;
}) {
  return (
    <div className="console-lifecycle-records">
      <section aria-labelledby="deletion-records-title">
        <div className="console-section-heading">
          <h3 id="deletion-records-title">Deletion requests</h3>
          <span>{deletions?.length ?? "—"} shown</span>
        </div>
        {deletions === null ? (
          <p className="console-empty">Deletion requests could not be loaded for this account.</p>
        ) : deletions.length ? (
          <div className="console-record-list">
            {deletions.map((deletion) => (
              <DeletionRequestRecord
                key={deletion.id}
                deletion={deletion}
                attempts={executionHistory[deletion.id]}
                busy={Boolean(busyId)}
                onExecute={onExecute}
                onRetry={onRetry}
                onVerify={onVerify}
                onReceipt={onReceipt}
                onRefreshExecution={onRefreshExecution}
              />
            ))}
          </div>
        ) : (
          <p className="console-empty">No deletion requests for this project.</p>
        )}
      </section>
      <section aria-labelledby="tombstone-records-title">
        <div className="console-section-heading">
          <h3 id="tombstone-records-title">Persistent tombstones</h3>
          <span>{tombstones?.length ?? "—"} shown</span>
        </div>
        {tombstones === null ? (
          <p className="console-empty">Tombstones could not be loaded for this account.</p>
        ) : tombstones.length ? (
          <div className="console-record-list">
            {tombstones.map((item) => <TombstoneRecord key={item.id} item={item} />)}
          </div>
        ) : (
          <p className="console-empty">No tombstones have been recorded.</p>
        )}
      </section>
      <section aria-labelledby="resurrection-records-title">
        <div className="console-section-heading">
          <h3 id="resurrection-records-title">Matching re-ingestion events</h3>
          <span>{resurrections?.length ?? "—"} shown</span>
        </div>
        {resurrections === null ? (
          <p className="console-empty">Re-ingestion matches could not be loaded for this account.</p>
        ) : resurrections.length ? (
          <div className="console-record-list">
            {resurrections.map((event) => (
              <article className="console-record" key={event.id}>
                <div>
                  <strong>Exact fingerprint match</strong>
                  <p>Source {event.sourceId} · tombstone {event.tombstoneId}</p>
                </div>
                <time dateTime={event.detectedAt}>{formatDate(event.detectedAt)}</time>
              </article>
            ))}
          </div>
        ) : (
          <p className="console-empty">
            No matching fingerprints have been reported. This check does not detect paraphrases
            or monitor ingestion automatically.
          </p>
        )}
      </section>
    </div>
  );
}

function TombstoneRecord({ item }: { item: Tombstone }) {
  return (
    <article className="console-record">
      <div><strong>Source {item.sourceId}</strong><p>Deletion {item.deletionId}</p></div>
      <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
    </article>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
