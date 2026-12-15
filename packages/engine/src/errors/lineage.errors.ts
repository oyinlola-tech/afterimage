import { LIMITS } from "../../../contracts/src/constants";

export class LineageDepthExceededError extends Error {
  constructor() {
    super(`Lineage exceeds the maximum depth of ${LIMITS.lineageDepthMax}`);
    this.name = "LineageDepthExceededError";
  }
}
