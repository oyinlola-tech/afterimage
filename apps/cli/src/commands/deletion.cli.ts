import type { Command } from "commander";
import { LIMITS } from "@afterimage/contracts";
import {
  executeDeletion,
  listDeletions,
  previewDeletionScope,
  requestDeletion,
  showDeletion,
  showDeletionAttempts,
} from "./deletion.command";

export function registerDeletionCommands(program: Command): void {
  const deletionCommand = program.command("deletion").description("Request and inspect deletion records");
  deletionCommand.command("request <source-id>")
    .description("Record a scoped deletion request and persistent tombstone")
    .requiredOption("--reason <reason>", "Reason for the deletion request")
    .requiredOption("--idempotency-key <key>", "Stable key for safe request retries")
    .option("--yes", "Confirm this deletion request in non-interactive mode")
    .option("--json", "Print machine-readable JSON")
    .action(requestDeletion);
  deletionCommand.command("scope <source-id>")
    .description("Preview registered descendants and deletion request blockers")
    .option("--json", "Print machine-readable JSON")
    .action(previewDeletionScope);
  deletionCommand.command("get <deletion-id>")
    .description("Inspect a deletion request, its recorded scope, and checks")
    .option("--json", "Print machine-readable JSON")
    .action(showDeletion);
  deletionCommand.command("execute <deletion-id>")
    .description("Queue configured deletion jobs; simulation results are explicitly labeled")
    .requiredOption("--idempotency-key <key>", "Stable key for safe request retries")
    .option("--scope-key <scope-key...>", "Retry only failed, retained, or unsupported scopes")
    .option("--yes", "Confirm queued provider deletion operations in non-interactive mode")
    .option("--json", "Print machine-readable JSON")
    .action(executeDeletion);
  deletionCommand.command("attempts <deletion-id>")
    .description("Inspect persisted deletion attempts and worker job states")
    .option("--json", "Print machine-readable JSON")
    .action(showDeletionAttempts);
  deletionCommand.command("list")
    .description("List deletion requests for a project")
    .requiredOption("--project-id <id>", "Project ID")
    .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`, String(LIMITS.pageSizeDefault))
    .option("--offset <number>", "Page offset", "0")
    .option("--json", "Print machine-readable JSON")
    .action(listDeletions);
}
