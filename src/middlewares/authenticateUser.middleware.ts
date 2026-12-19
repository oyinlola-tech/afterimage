import { HEADERS } from "../constants";
import { unauthenticated } from "../errors";
import type { Authenticator } from "../interfaces";

export async function authenticateUserMiddleware(
  headers: Pick<Headers, "get">,
  authenticator: Authenticator,
) {
  const user = await authenticator.authenticate(getBearerCredential(headers));
  if (!user) throw unauthenticated();
  return user;
}

function getBearerCredential(headers: Pick<Headers, "get">): string | null {
  const value = headers.get(HEADERS.authorization);
  if (!value) return null;
  const match = /^Bearer\s+(.+)$/i.exec(value.trim());
  return match?.[1] ?? null;
}
