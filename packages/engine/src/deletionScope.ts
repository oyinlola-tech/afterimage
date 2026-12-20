import { DeletionScopeBlockReason } from "@afterimage/contracts";
import type { DeletionScopeBlockReason as BlockReason } from "@afterimage/contracts";

export function getDeletionScopeBlockReason(
  source: { legalHold: boolean; deletedAt: string | null },
  hasTombstone: boolean,
): BlockReason | null {
  if (source.legalHold) return DeletionScopeBlockReason.LegalHold;
  if (source.deletedAt) return DeletionScopeBlockReason.AlreadyDeleted;
  if (hasTombstone) return DeletionScopeBlockReason.TombstoneExists;
  return null;
}
