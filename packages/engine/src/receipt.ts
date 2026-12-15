export type JsonValue =
  string | number | boolean | null | readonly JsonValue[] | { readonly [key: string]: JsonValue };

export function canonicalJson(value: JsonValue): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((item) => canonicalJson(item)).join(",")}]`;
  const record = value as { readonly [key: string]: JsonValue };
  const entries = Object.keys(record)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`);
  return `{${entries.join(",")}}`;
}

export type ReceiptCheck = {
  artifactId: string;
  connectorId: string | null;
  outcome: string;
  verdict: string;
  observedAt: string;
};

export type ReceiptInput = {
  version: string;
  organizationId: string;
  deletionId: string;
  sourceId: string;
  status: string;
  requestedAt: string;
  completedAt: string | null;
  checks: readonly ReceiptCheck[];
};

export function buildReceiptPayload(input: ReceiptInput): string {
  const checks = [...input.checks]
    .sort((a, b) => a.artifactId.localeCompare(b.artifactId))
    .map((check) => ({ ...check }));
  const checkedSystems = [...new Set(checks.flatMap((check) => check.connectorId ?? []))].sort();
  const unverifiedSystems = [...new Set(checks
    .filter((check) => check.connectorId && check.verdict === "unverified")
    .map((check) => check.connectorId as string))].sort();
  return canonicalJson({ ...input, checks, checkedSystems, unverifiedSystems });
}
