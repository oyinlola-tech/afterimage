import { CognitoJwtVerifier } from "aws-jwt-verify";
import type { Authenticator } from "../interfaces";

export function createCognitoAuthenticator(userPoolId: string, appClientId: string): Authenticator {
  const verifier = CognitoJwtVerifier.create({ userPoolId, tokenUse: "access", clientId: appClientId });
  return {
    async authenticate(credential) {
      if (!credential) return null;
      try {
        const claims = await verifier.verify(credential);
        return typeof claims.sub === "string" && claims.sub ? { userId: claims.sub } : null;
      } catch {
        return null;
      }
    },
  };
}
