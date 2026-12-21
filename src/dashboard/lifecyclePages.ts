import type { AfterimageClient } from "@afterimage/sdk";

export async function loadLifecyclePages({
  client,
  projectId,
  limit,
  offsets,
}: {
  client: AfterimageClient;
  projectId: string;
  limit: number;
  offsets: { deletion: number; tombstone: number; resurrection: number; verification: number };
}) {
  return Promise.all([
    settle(client.listDeletions({ projectId, limit, offset: offsets.deletion })),
    settle(client.listTombstones({ projectId, limit, offset: offsets.tombstone })),
    settle(client.listResurrections({ projectId, limit, offset: offsets.resurrection })),
    settle(client.listVerificationRuns({ projectId, limit, offset: offsets.verification })),
  ]);
}

function settle<Response>(request: Promise<Response>): Promise<PromiseSettledResult<Response>> {
  return request.then(
    (value) => ({ status: "fulfilled", value }),
    (reason: unknown) => ({ status: "rejected", reason }),
  );
}
