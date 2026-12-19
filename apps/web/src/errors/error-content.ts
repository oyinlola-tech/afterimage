export type ErrorCopy = { code: string; label: string; title: [string, string]; body: string };

export const ERROR_PAGES: Record<string, ErrorCopy> = {
  "400": {
    code: "400",
    label: "Bad request",
    title: ["That request didn’t make sense.", "Let’s retrace its lineage."],
    body: "Something in the request was malformed. Check the address and try again.",
  },
  "401": {
    code: "401",
    label: "Sign in required",
    title: ["We need to know who you are.", "Then the copies can be shown."],
    body: "This page needs an authenticated session for your organization.",
  },
  "403": {
    code: "403",
    label: "Forbidden",
    title: ["This copy isn’t yours to see.", "Tenant boundaries hold here."],
    body: "You’re signed in, but your role doesn’t grant access to this resource.",
  },
  "404": {
    code: "404",
    label: "Not found",
    title: ["This page left no afterimage.", "But you can enjoy the copies."],
    body: "This page address was not found. It does not indicate whether any data lifecycle record exists.",
  },
  "408": {
    code: "408",
    label: "Request timeout",
    title: ["That took longer than a nightly sync.", "Give it another try."],
    body: "The server stopped waiting for the request to finish.",
  },
  "410": {
    code: "410",
    label: "Gone",
    title: ["This page is no longer available.", "The address has been retired."],
    body: "This status applies to the web resource only; it is not evidence that data was deleted or verified.",
  },
  "429": {
    code: "429",
    label: "Rate limited",
    title: ["Easy there — too many requests.", "Let the tombstones catch their breath."],
    body: "You’ve hit the request limit for now. Wait a moment, then try again.",
  },
  "500": {
    code: "500",
    label: "Server error",
    title: ["Something broke on our side.", "We’re verifying what happened."],
    body: "An unexpected error occurred. The request was not completed; try again shortly.",
  },
  "502": {
    code: "502",
    label: "Bad gateway",
    title: ["An upstream response was invalid.", "The request could not be completed."],
    body: "An upstream service returned an invalid response.",
  },
  "503": {
    code: "503",
    label: "Service unavailable",
    title: ["Afterimage is temporarily unavailable.", "We cannot confirm service state."],
    body: "The service is temporarily unavailable, usually for maintenance. Please check back soon.",
  },
  "504": {
    code: "504",
    label: "Gateway timeout",
    title: ["An upstream system went quiet.", "Inconclusive, not complete."],
    body: "An upstream service didn’t answer in time. We record that as inconclusive, never as done.",
  },
};

export const ERROR_CODES = Object.keys(ERROR_PAGES);

export const ERROR_MESSAGES = {
  OUTBOUND_LINK_BLOCKED:
    "That link isn’t one we can send you to. Only Afterimage’s own repository links are allowed.",
} as const;

export const ERROR_CODE = {
  BAD_REQUEST: "400",
  UNAUTHORIZED: "401",
  FORBIDDEN: "403",
  NOT_FOUND: "404",
  INTERNAL_SERVER_ERROR: "500",
} as const;

export const REDIRECT_COPY = {
  code: "302",
  label: "Redirecting",
  title: ["You’re leaving Afterimage.", "Your copies will wait here."] as [string, string],
  body: "We’re sending you to an external site. It isn’t operated by Afterimage.",
};

export const GHOST_CARDS = [
  { label: "Source", icon: "file", tone: "#f25533" },
  { label: "Parsed text", icon: "scroll", tone: "#2e4dff" },
  { label: "Chunks", icon: "layers", tone: "#1fa382" },
  { label: "Embeddings", icon: "network", tone: "#7e22ce" },
  { label: "Vector index", icon: "database", tone: "#be185d" },
  { label: "Search index", icon: "scan", tone: "#a8280b" },
  { label: "Cached answer", icon: "message", tone: "#f59e0b" },
  { label: "Summary", icon: "sparkles", tone: "#0ea5e9" },
  { label: "Chat memory", icon: "bot", tone: "#6366f1" },
  { label: "Backup", icon: "server", tone: "#525252" },
  { label: "Tombstone", icon: "fingerprint", tone: "#161618" },
  { label: "Receipt", icon: "receipt", tone: "#dd340d" },
];
