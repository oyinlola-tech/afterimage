import { CONTROLLED_VECTOR_LIMITS } from "@afterimage/contracts";
import { ERROR_MESSAGES } from "../errors";

export type VectorMatch = { locator: string; score: number };

export function rankControlledVectors(
  query: readonly number[],
  records: readonly { locator: string; embedding: number[] }[],
  limit: number,
): VectorMatch[] {
  if (!validVector(query) || !Number.isInteger(limit) || limit < 1 || limit > CONTROLLED_VECTOR_LIMITS.results
    || records.length > CONTROLLED_VECTOR_LIMITS.records) {
    throw new RangeError(ERROR_MESSAGES.ControlledVectorBounds);
  }
  return records.flatMap(({ locator, embedding }) => {
    if (!validVector(embedding) || embedding.length !== query.length) return [];
    const score = cosineSimilarity(query, embedding);
    return score === null ? [] : [{ locator, score }];
  }).sort((left, right) => right.score - left.score || left.locator.localeCompare(right.locator)).slice(0, limit);
}

function validVector(vector: readonly number[]): boolean {
  return vector.length > 0 && vector.length <= CONTROLLED_VECTOR_LIMITS.dimensions
    && vector.every(Number.isFinite) && vector.some((value) => value !== 0);
}

function cosineSimilarity(left: readonly number[], right: readonly number[]): number | null {
  const leftScale = Math.max(...left.map(Math.abs));
  const rightScale = Math.max(...right.map(Math.abs));
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;
  for (const [index, value] of left.entries()) {
    const a = value / leftScale;
    const b = (right[index] ?? 0) / rightScale;
    dot += a * b;
    leftNorm += a * a;
    rightNorm += b * b;
  }
  const score = dot / Math.sqrt(leftNorm * rightNorm);
  return Number.isFinite(score) ? Math.max(-1, Math.min(1, score)) : null;
}
