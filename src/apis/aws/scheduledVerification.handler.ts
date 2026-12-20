import { createCatalogRouteRuntime } from "../catalogRouteRuntime";
import { runScheduledVerification } from "../../jobs";

let runtime: ReturnType<typeof createCatalogRouteRuntime> | undefined;

export async function handler(event: unknown) {
  runtime ??= createCatalogRouteRuntime();
  return runScheduledVerification(event, runtime);
}
