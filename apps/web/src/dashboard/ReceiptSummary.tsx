import { RECEIPT_VERSION, receiptPayloadSchema, type ReceiptIntegrityResponse } from "@afterimage/contracts";
import { ReceiptPayloadDetails } from "./ReceiptPayloadDetails";

type ReceiptIntegrity = ReceiptIntegrityResponse["data"];

export function ReceiptSummary({ integrity }: { integrity: ReceiptIntegrity }) {
  const { receipt } = integrity;
  const payload = parseReceiptPayload(receipt.payload);

  return (
    <section className="console-receipt-summary" aria-labelledby="receipt-summary-title">
      <div className="console-section-heading">
        <div>
          <p className="console-kicker">SIGNED EVIDENCE</p>
          <h3 id="receipt-summary-title">Receipt {receipt.id}</h3>
        </div>
        <button className="console-button is-quiet" onClick={() => downloadReceipt(integrity)} type="button">
          Download receipt JSON
        </button>
      </div>
      <dl className="console-receipt-integrity">
        <div><dt>Issued</dt><dd>{formatDate(receipt.issuedAt)}</dd></div>
        <div><dt>Payload version</dt><dd>{receipt.version}</dd></div>
        <div><dt>Digest</dt><dd>{integrity.digestValid ? "Valid" : "Invalid"}</dd></div>
        <div><dt>Signature</dt><dd>{integrity.signatureValid ? "Valid for configured key" : "Invalid or key unavailable"}</dd></div>
        <div><dt>Signing key ID</dt><dd>{receipt.keyId}</dd></div>
      </dl>
      {!integrity.digestValid || !integrity.signatureValid ? (
        <p className="console-message is-error" role="alert">
          Receipt integrity could not be verified. Review the downloaded signed record with the correct key.
        </p>
      ) : null}
      {payload ? (
        <ReceiptPayloadDetails payload={payload} />
      ) : (
        <p className="console-muted">
          This payload uses a format the dashboard cannot summarize. Download retains the exact stored receipt.
          Current dashboard details support {RECEIPT_VERSION}.
        </p>
      )}
    </section>
  );
}

function parseReceiptPayload(value: string) {
  try {
    const payload: unknown = JSON.parse(value);
    const parsed = receiptPayloadSchema.safeParse(payload);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function downloadReceipt(integrity: ReceiptIntegrity): void {
  const content = JSON.stringify({
    receipt: integrity.receipt,
    integrity: {
      digestValid: integrity.digestValid,
      signatureValid: integrity.signatureValid,
    },
  }, null, 2);
  const file = new Blob([content], { type: "application/json" });
  const downloadUrl = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = `afterimage-receipt-${integrity.receipt.id}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}
