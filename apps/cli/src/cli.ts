#!/usr/bin/env node
import { Command } from "commander";
import { readFile } from "node:fs/promises";
import { ArtifactKind, LIMITS } from "@afterimage/contracts";
import {
  connectorKinds,
  createConnector,
  createProject,
  initializeProject,
  listConnectors,
  listProjects,
  listSources,
  requestDeletion,
  recordLineageArtifact,
  runDoctor,
  showLineage,
  showDeletion,
  showStatus,
} from "./commands";
import { formatCliError } from "./errors";

const metadata = JSON.parse(
  await readFile(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };
const program = new Command()
  .name("afterimage")
  .description("Inspect and manage Afterimage data lifecycle operations")
  .version(metadata.version)
  .showHelpAfterError()
  .exitOverride();

program.command("init")
  .description("Create a validated project configuration")
  .option("--api-url <url>", "Afterimage API base URL")
  .option("--organization-id <id>", "Organization ID selected for API requests")
  .option("--project-name <name>", "Project name")
  .option("--project-id <id>", "Existing Afterimage project ID")
  .option("--force", "Replace an existing configuration file")
  .action(initializeProject);
program.command("status")
  .description("Check the configured Afterimage API")
  .option("--json", "Print machine-readable JSON")
  .action(showStatus);
program.command("doctor")
  .description("Check the CLI runtime, configuration, and API connection")
  .option("--json", "Print machine-readable JSON")
  .action(runDoctor);
program.command("sources")
  .description("Manage registered source inventory")
  .command("list")
  .description("List source metadata in the selected organization")
  .option("--project-id <id>", "Filter by project ID")
  .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`, String(LIMITS.pageSizeDefault))
  .option("--offset <number>", "Page offset", "0")
  .option("--json", "Print machine-readable JSON")
  .action(listSources);
const connectorCommand = program.command("connectors").description("Manage configured connector inventory");
connectorCommand.command("list")
  .description("List connectors for a project")
  .option("--project-id <id>", "Filter by project ID")
  .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`)
  .option("--offset <number>", "Page offset")
  .option("--json", "Print machine-readable JSON")
  .action(listConnectors);
connectorCommand.command("create")
  .description("Register a connector reference")
  .option("--project-id <id>", "Project ID (defaults to the configured project)")
  .requiredOption("--name <name>", "Connector name")
  .requiredOption("--kind <kind>", `System kind (${connectorKinds.join(", ")})`)
  .requiredOption("--endpoint-ref <reference>", "Non-secret connector endpoint reference")
  .option("--json", "Print machine-readable JSON")
  .action(createConnector);
const lineageCommand = program.command("lineage").description("Inspect and record source lineage metadata");
lineageCommand.command("show <source-id>")
  .description("Show a source and its registered derived artifacts")
  .option("--json", "Print machine-readable JSON")
  .action(showLineage);
lineageCommand.command("record <source-id>")
  .description("Register an artifact derived from a source")
  .requiredOption("--project-id <id>", "Project ID")
  .requiredOption("--connector-id <id>", "Connector ID")
  .requiredOption("--kind <kind>", `Artifact kind (${Object.values(ArtifactKind).join(", ")})`)
  .requiredOption("--locator <reference>", "Non-secret artifact locator")
  .option("--parent-artifact-id <id...>", "Parent artifact ID(s); defaults to the source")
  .option("--json", "Print machine-readable JSON")
  .action(recordLineageArtifact);
const deletionCommand = program.command("deletion").description("Request and inspect deletion records");
deletionCommand.command("request <source-id>")
  .description("Record a scoped deletion request and persistent tombstone")
  .requiredOption("--reason <reason>", "Reason for the deletion request")
  .requiredOption("--idempotency-key <key>", "Stable key for safe request retries")
  .option("--json", "Print machine-readable JSON")
  .action(requestDeletion);
deletionCommand.command("get <deletion-id>")
  .description("Inspect a deletion request, its recorded scope, and checks")
  .option("--json", "Print machine-readable JSON")
  .action(showDeletion);
const projectCommand = program.command("project").description("Manage projects in the selected organization");
projectCommand.command("list")
  .description("List projects")
  .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`)
  .option("--offset <number>", "Page offset")
  .option("--json", "Print machine-readable JSON")
  .action(listProjects);
projectCommand.command("create")
  .description("Create a project")
  .requiredOption("--name <name>", "Project name")
  .option("--description <description>", "Project description")
  .option("--json", "Print machine-readable JSON")
  .action(createProject);

try {
  await program.parseAsync(process.argv);
} catch (error) {
  const exitCode = typeof error === "object" && error && "exitCode" in error
    ? Number(error.exitCode)
    : 1;
  if (exitCode !== 0) console.error(JSON.stringify(formatCliError(error)));
  process.exitCode = Number.isInteger(exitCode) ? exitCode : 1;
}
