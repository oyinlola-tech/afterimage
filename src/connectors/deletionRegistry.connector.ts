import type { DeletionConnectorRegistry } from "../interfaces";

export function combineDeletionConnectorRegistries(
  ...registries: readonly DeletionConnectorRegistry[]
): DeletionConnectorRegistry {
  return {
    forSystem(systemKind) {
      for (const registry of registries) {
        const connector = registry.forSystem(systemKind);
        if (connector) return connector;
      }
      return null;
    },
  };
}
