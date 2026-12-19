import type {
  DeletionListResponse,
  TombstoneListResponse,
  ResurrectionListResponse,
} from "@afterimage/contracts";
import { DeletionStatus } from "@afterimage/contracts";
import { DASHBOARD_LIFECYCLE_LABELS } from "../constants";

type Deletion = DeletionListResponse["data"]["items"][number];
type Tombstone = TombstoneListResponse["data"]["items"][number];
type Resurrection = ResurrectionListResponse["data"]["items"][number];

export function LifecycleRecords({
  deletions,
  tombstones,
  resurrections,
  busyId,
  onExecute,
  onVerify,
  onReceipt,
}: {
  deletions: Deletion[] | null;
  tombstones: Tombstone[] | null;
  resurrections: Resurrection[] | null;
  busyId: string;
  onExecute: (deletionId: string) => void;
  onVerify: (deletionId: string) => void;
  onReceipt: (deletionId: string) => void;
}) {
  return <div className="console-lifecycle-records">
    <section aria-labelledby="deletion-records-title"><div className="console-section-heading"><h3 id="deletion-records-title">Deletion requests</h3><span>{deletions?.length ?? "—"} shown</span></div>
      {deletions === null ? <p className="console-empty">Deletion requests could not be loaded for this account.</p> : deletions.length ? <div className="console-record-list">{deletions.map((deletion) => <article className="console-record console-lifecycle-record" key={deletion.id}>
        <div className="console-lifecycle-summary">
          <strong>{deletion.reason}</strong>
          <p>{deletion.artifactIds.length} known artifact(s) · requested {formatDate(deletion.requestedAt)}</p>
          <span className={`console-status ${statusClass(deletion.status)}`}>
            {DASHBOARD_LIFECYCLE_LABELS[deletion.status] ?? deletion.status}
          </span>
        </div>
        <div className="console-lifecycle-actions">
          <button className="console-button is-quiet" disabled={Boolean(busyId)} onClick={() => onExecute(deletion.id)} type="button">Queue execution</button>
          <button className="console-button is-quiet" disabled={Boolean(busyId)} onClick={() => onVerify(deletion.id)} type="button">Run checks</button>
          <button className="console-button is-quiet" disabled={Boolean(busyId)} onClick={() => onReceipt(deletion.id)} type="button">Issue receipt</button>
        </div>
      </article>)}</div> : <p className="console-empty">No deletion requests for this project.</p>}
    </section>
    <section aria-labelledby="tombstone-records-title"><div className="console-section-heading"><h3 id="tombstone-records-title">Persistent tombstones</h3><span>{tombstones?.length ?? "—"} shown</span></div>
      {tombstones === null ? <p className="console-empty">Tombstones could not be loaded for this account.</p> : tombstones.length ? <div className="console-record-list">{tombstones.map((item) => <TombstoneRecord key={item.id} item={item} />)}</div> : <p className="console-empty">No tombstones have been recorded.</p>}
    </section>
    <section aria-labelledby="resurrection-records-title"><div className="console-section-heading"><h3 id="resurrection-records-title">Matching re-ingestion events</h3><span>{resurrections?.length ?? "—"} shown</span></div>
      {resurrections === null ? <p className="console-empty">Re-ingestion matches could not be loaded for this account.</p> : resurrections.length ? <div className="console-record-list">{resurrections.map((event) => <article className="console-record" key={event.id}><div><strong>Exact fingerprint match</strong><p>Source {event.sourceId} · tombstone {event.tombstoneId}</p></div><time dateTime={event.detectedAt}>{formatDate(event.detectedAt)}</time></article>)}</div> : <p className="console-empty">No matching fingerprints have been reported. This check does not detect paraphrases or monitor ingestion automatically.</p>}
    </section>
  </div>;
}

function TombstoneRecord({ item }: { item: Tombstone }) {
  return <article className="console-record"><div><strong>Source {item.sourceId}</strong><p>Deletion {item.deletionId}</p></div><time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time></article>;
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function statusClass(status: Deletion["status"]): string {
  if (status === DeletionStatus.Failed) return "is-failed";
  if (status === DeletionStatus.Verified) return "is-verified";
  if (status === DeletionStatus.Held) return "is-held";
  return "is-pending";
}
