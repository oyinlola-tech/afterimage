import { REPOSITORY_URL } from "../content/site";

const ALLOWED_PREFIXES = [REPOSITORY_URL];

export function isAllowedOutbound(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    return ALLOWED_PREFIXES.some((prefix) => {
      const allowed = new URL(prefix);
      return (
        parsed.origin === allowed.origin &&
        (parsed.pathname === allowed.pathname || parsed.pathname.startsWith(`${allowed.pathname}/`))
      );
    });
  } catch {
    return false;
  }
}

export function outboundHref(url: string): string {
  return isAllowedOutbound(url) ? `/redirect?to=${encodeURIComponent(url)}` : url;
}
