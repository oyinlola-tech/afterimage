import type { Command } from "commander";
import { LIMITS } from "@afterimage/contracts";
import { getVerificationRun, listVerificationRuns, runVerification } from "./verification.command";

export function registerVerificationCommands(program: Command): void {
  const verificationCommand = program.command("verification").description("Run and inspect retrieval verification");
  program.command("verify <deletion-id>")
    .description("Run retrieval verification for a deletion request")
    .option("--json", "Print machine-readable JSON")
    .action(runVerification);
  verificationCommand.command("list")
    .description("List persisted verification runs for a project")
    .requiredOption("--project-id <id>", "Project ID")
    .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`)
    .option("--offset <number>", "Number of runs to skip")
    .option("--json", "Print machine-readable JSON")
    .action(listVerificationRuns);
  verificationCommand.command("run <deletion-id>")
    .description("Record retrieval observations for the known deletion scope")
    .option("--json", "Print machine-readable JSON")
    .action(runVerification);
  verificationCommand.command("get <run-id>")
    .description("Inspect a persisted verification run")
    .option("--json", "Print machine-readable JSON")
    .action(getVerificationRun);
}
