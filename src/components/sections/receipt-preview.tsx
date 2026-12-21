import { DEMO_LABEL, REQUEST_ID, SOURCE_ID, VERIFICATION_FEED } from "../../content/demo";
import { Icon } from "../icon";

const SUMMARY = [
  { label: "Scope", value: `${SOURCE_ID} · 7 artifacts` },
  { label: "Systems checked", value: "4 of 5 connected" },
  { label: "Tombstone", value: "Active since 14:05" },
  { label: "Excluded", value: "Backups (not connected)" },
];

export function ReceiptPreview({ onClose }: { onClose: () => void }) {
  return (
    <div className="receipt" role="dialog" aria-label={`Receipt ${REQUEST_ID}`}>
      <div className="receipt-head">
        <div>
          <p className="receipt-eyebrow">Deletion receipt · {DEMO_LABEL}</p>
          <p className="receipt-title">{REQUEST_ID}</p>
        </div>
        <button type="button" className="receipt-close" onClick={onClose}>
          <span className="sr-only">Close receipt</span>
          <Icon name="close" size={18} />
        </button>
      </div>
      <dl className="receipt-summary">
        {SUMMARY.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="receipt-checks">
        {VERIFICATION_FEED.map((row, index) => (
          <li key={index} data-tone={row.tone}>
            <span>{row.system}</span>
            <span>{row.check}</span>
            <strong>{row.result}</strong>
          </li>
        ))}
      </ul>
      <p className="receipt-limit">
        “No match” is bounded to the paths and times above. This receipt does not claim physical
        erasure.
      </p>
    </div>
  );
}
