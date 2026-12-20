import type { SourceView } from "@afterimage/contracts";
import type { Source } from "../models";

export function toSourceView(source: Source): SourceView {
  return {
    id: source.id,
    projectId: source.projectId,
    connectorId: source.connectorId,
    name: source.name,
    externalRef: source.externalRef,
    legalHold: source.legalHold,
    deletedAt: source.deletedAt,
    createdAt: source.createdAt,
  };
}
