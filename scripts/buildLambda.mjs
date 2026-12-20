import { rm } from "node:fs/promises";
import { build } from "esbuild";

const outdir = "dist/lambda";
await rm(outdir, { recursive: true, force: true });
await build({
  entryPoints: {
    apiGateway: "src/apis/aws/apiGateway.handler.ts",
    deletionQueue: "src/apis/aws/deletionQueue.handler.ts",
    scheduledVerification: "src/apis/aws/scheduledVerification.handler.ts",
  },
  outdir,
  outExtension: { ".js": ".cjs" },
  bundle: true,
  platform: "node",
  target: "node24",
  format: "cjs",
  external: ["pg-native"],
  sourcemap: true,
});
