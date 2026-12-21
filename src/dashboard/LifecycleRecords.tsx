import type {
  DeletionExecutionStatusResponse,
  DeletionListResponse,
  ResurrectionListResponse,
  ResolveResurrectionInput,
  TombstoneListResponse,
} from "@afterimage/contracts";
import { DeletionRequestRecord } from "./DeletionRequestRecord";
import { RecordPagination } from "./RecordPagination";
import { ResurrectionResolutionForm } from "./ResurrectionResolutionForm";

type Deletions = DeletionListResponse["data"];
type Tombstones = TombstoneListResponse["data"];
type Resurrections = ResurrectionListResponse["data"];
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
  onDeletionPageChange,
  onTombstonePageChange,
  onResurrectionPageChange,
  onResolveResurrection,
}: {
  deletions: Deletions | null;
  tombstones: Tombstones | null;
  resurrections: Resurrections | null;
  executionHistory: Record<string, Attempt[] | null>;
  busyId: string;
  onExecute: (deletionId: string) => void;
  onRetry: (deletionId: string, scopeKeys: string[]) => void;
  onVerify: (deletionId: string) => void;
  onReceipt: (deletionId: string) => void;
  onRefreshExecution: (deletionId: string) => void;
  onDeletionPageChange: (offset: number) => void;
  onTombstonePageChange: (offset: number) => void;
  onResurrectionPageChange: (offset: number) => void;
  onResolveResurrection: (input: ResolveResurrectionInput) => void;
}) {
  return (
    <div className="console-lifecycle-records">
      <section aria-labelledby="deletion-records-title">
        <div className="console-section-heading">
          <h3 id="deletion-records-title">Deletion requests</h3>
          <span>{deletions?.total ?? "—"} total</span>
        </div>
        {deletions === null ? (
          <p className="console-empty">Deletion requests could not be loaded for this account.</p>
        ) : deletions.items.length ? (
          <div className="console-record-list">
            {deletions.items.map((deletion) => (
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
        {deletions && (
          <RecordPagination
            label="Deletion requests"
            limit={deletions.limit}
            offset={deletions.offset}
            onChange={onDeletionPageChange}
            total={deletions.total}
          />
        )}
      </section>
      <section aria-labelledby="tombstone-records-title">
        <div className="console-section-heading">
          <h3 id="tombstone-records-title">Persistent tombstones</h3>
          <span>{tombstones?.total ?? "—"} total</span>
        </div>
        {tombstones === null ? (
          <p className="console-empty">Tombstones could not be loaded for this account.</p>
        ) : tombstones.items.length ? (
          <div className="console-record-list">
            {tombstones.items.map((item) => <TombstoneRecord key={item.id} item={item} />)}
          </div>
        ) : (
          <p className="console-empty">No tombstones have been recorded.</p>
        )}
        {tombstones && (
          <RecordPagination
            label="Tombstones"
            limit={tombstones.limit}
            offset={tombstones.offset}
            onChange={onTombstonePageChange}
            total={tombstones.total}
          />
        )}
      </section>
      <section aria-labelledby="resurrection-records-title">
        <div className="console-section-heading">
          <h3 id="resurrection-records-title">Matching re-ingestion events</h3>
          <span>{resurrections?.total ?? "—"} total</span>
        </div>
        {resurrections === null ? (
          <p className="console-empty">Re-ingestion matches could not be loaded for this account.</p>
        ) : resurrections.items.length ? (
          <div className="console-record-list">
            {resurrections.items.map((event) => (
              <article className="console-record" key={event.id}>
                <div>
                  <strong>Exact fingerprint match</strong>
                  <p>Source {event.sourceId} · tombstone {event.tombstoneId}</p>
                  {event.resolution && <p>Classification: {event.resolution.replaceAll("_", " ")}</p>}
                  {!event.resolution && <ResurrectionResolutionForm eventId={event.id}
                    disabled={Boolean(busyId)} onResolve={onResolveResurrection} />}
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
        {resurrections && (
          <RecordPagination
            label="Matching re-ingestion events"
            limit={resurrections.limit}
            offset={resurrections.offset}
            onChange={onResurrectionPageChange}
            total={resurrections.total}
          />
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
