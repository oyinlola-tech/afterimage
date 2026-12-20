#!/usr/bin/env node
import { Command, Option } from "commander";
import { readFile } from "node:fs/promises";
import { ArtifactKind, CONTROLLED_VECTOR_LIMITS, LIMITS, ResurrectionResolution } from "@afterimage/contracts";
import {
  connectorKinds,
  connectorCapabilities,
  createConnector,
  inspectConnector,
  testConnector,
  searchVectors,
  createProject,
  checkResurrections,
  initializeProject,
  login,
  logout,
  whoami,
  listConnectors,
  listProjects,
  inspectProject,
  listResurrections,
  resolveResurrection,
  listSources,
  registerSource,
  setSourceLegalHold,
  registerDeletionCommands,
  registerVerificationCommands,
  recordLineageArtifact,
  exportLineage,
  traceRegisteredLineage,
  runDoctor,
  showLineage,
  showStatus,
  issueReceipt,
  showReceipt,
  downloadReceipt,
  createOrganization,
  listOrganizations,
  listAuditEvents,
  listProjectTombstones,
  seedDemoScenario,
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

program.command("whoami")
  .description("Show the authenticated organization membership")
  .option("--json", "Print machine-readable JSON")
  .action(whoami);

program.command("init")
  .description("Create a validated project configuration")
  .option("--api-url <url>", "Afterimage API base URL")
  .option("--organization-id <id>", "Organization ID selected for API requests")
  .option("--project-name <name>", "Project name")
  .option("--project-id <id>", "Existing Afterimage project ID")
  .option("--force", "Replace an existing configuration file")
  .action(initializeProject);
const authCommand = program.command("auth").description("Sign in to Afterimage with Cognito OAuth");
authCommand.command("login")
  .description("Sign in in your browser using OAuth with PKCE")
  .action(login);
authCommand.command("logout")
  .description("Remove the locally stored Afterimage access token")
  .action(logout);
program.command("status")
  .description("Check the configured Afterimage API")
  .option("--json", "Print machine-readable JSON")
  .action(showStatus);
program.command("doctor")
  .description("Check the CLI runtime, configuration, and API connection")
  .option("--json", "Print machine-readable JSON")
  .action(runDoctor);
const organizationCommand = program.command("organizations").description("Manage your organization workspaces");
organizationCommand.command("list")
  .description("List organizations linked to the signed-in identity")
  .option("--json", "Print machine-readable JSON")
  .action(listOrganizations);
organizationCommand.command("create")
  .description("Create an organization and become its owner")
  .requiredOption("--name <name>", "Organization name")
  .option("--json", "Print machine-readable JSON")
  .action(createOrganization);
const auditCommand = program.command("audit").description("Inspect organization audit history");
auditCommand.command("list")
  .description("List recent audit events")
  .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`, String(LIMITS.pageSizeDefault))
  .option("--offset <number>", "Page offset", "0")
  .option("--json", "Print machine-readable JSON")
  .action(listAuditEvents);
const tombstoneCommand = program.command("tombstones").description("Inspect persistent deletion tombstones");
tombstoneCommand.command("list")
  .description("List tombstones for a project without exposing fingerprint digests")
  .requiredOption("--project-id <id>", "Project ID")
  .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`, String(LIMITS.pageSizeDefault))
  .option("--offset <number>", "Page offset", "0")
  .option("--json", "Print machine-readable JSON")
  .action(listProjectTombstones);
const sourceCommand = program.command("sources").description("Manage registered source inventory");
sourceCommand.command("list")
  .description("List source metadata in the selected organization")
  .option("--project-id <id>", "Filter by project ID")
  .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`, String(LIMITS.pageSizeDefault))
  .option("--offset <number>", "Page offset", "0")
  .option("--json", "Print machine-readable JSON")
  .action(listSources);
sourceCommand.command("get <source-id>")
  .description("Get source metadata and its registered lineage")
  .option("--json", "Print machine-readable JSON")
  .action(showLineage);
sourceCommand.command("inspect <source-id>")
  .description("Inspect source metadata and its registered lineage")
  .option("--json", "Print machine-readable JSON")
  .action(showLineage);
sourceCommand.command("register")
  .description("Register source metadata using a SHA-256 digest; source contents are not uploaded")
  .option("--project-id <id>", "Project ID (defaults to the configured project)")
  .requiredOption("--connector-id <id>", "Registered connector ID")
  .requiredOption("--name <name>", "Source label")
  .requiredOption("--external-ref <reference>", "Non-secret provider source reference")
  .requiredOption("--fingerprint-digest <sha256>", "SHA-256 digest of source contents")
  .option("--json", "Print machine-readable JSON")
  .action(registerSource);
sourceCommand.command("legal-hold <source-id>")
  .description("Set or release an administrator-managed source legal hold")
  .addOption(
    new Option("--held <true|false>", "Whether to enable or release the hold")
      .choices(["true", "false"])
      .makeOptionMandatory(),
  )
  .option("--json", "Print machine-readable JSON")
  .action((sourceId, options) => setSourceLegalHold(sourceId, {
    held: options.held === "true",
    json: options.json,
  }));
const connectorCommand = program.command("connectors").description("Manage configured connector inventory");
connectorCommand.command("search <connector-id>")
  .description("Search a controlled vector connector")
  .requiredOption("--embedding-file <path>", "JSON file containing a numeric query vector")
  .option("--limit <number>", `Maximum matches (1-${CONTROLLED_VECTOR_LIMITS.results})`)
  .option("--json", "Print machine-readable JSON")
  .action(searchVectors);
connectorCommand.command("test <connector-id>")
  .description("Check the configured connector's supported health probe")
  .option("--json", "Print machine-readable JSON")
  .action(testConnector);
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
  .option("--capability <capability...>", `Declared operations (${connectorCapabilities.join(", ")})`)
  .option("--json", "Print machine-readable JSON")
  .action(createConnector);
connectorCommand.command("inspect <connector-id>")
  .description("Inspect connector metadata in the selected project")
  .option("--project-id <id>", "Project ID (defaults to the configured project)")
  .option("--json", "Print machine-readable JSON")
  .action(inspectConnector);
const lineageCommand = program.command("lineage").description("Inspect and record source lineage metadata");
lineageCommand.command("show <source-id>")
  .description("Show a source and its registered derived artifacts")
  .option("--json", "Print machine-readable JSON")
  .action(showLineage);
lineageCommand.command("trace <source-id>")
  .description("Trace registered descendants in bounded breadth-first order")
  .option("--json", "Print machine-readable JSON")
  .action(traceRegisteredLineage);
lineageCommand.command("export <source-id>")
  .description("Export registered source and artifact lineage as CSV, or JSON with --json")
  .option("--json", "Print machine-readable JSON")
  .action(exportLineage);
lineageCommand.command("record <source-id>")
  .description("Register an artifact derived from a source")
  .requiredOption("--project-id <id>", "Project ID")
  .requiredOption("--connector-id <id>", "Connector ID")
  .requiredOption("--kind <kind>", `Artifact kind (${Object.values(ArtifactKind).join(", ")})`)
  .requiredOption("--locator <reference>", "Non-secret artifact locator")
  .option("--parent-artifact-id <id...>", "Parent artifact ID(s); defaults to the source")
  .option("--json", "Print machine-readable JSON")
  .action(recordLineageArtifact);
registerDeletionCommands(program);
registerVerificationCommands(program);
const resurrectionCommand = program.command("resurrection").description("Check and inspect matching re-ingestion events");
resurrectionCommand.command("resolve <event-id>")
  .description("Record an operator classification for a detected event")
  .addOption(new Option("--resolution <classification>", "Operator classification")
    .choices(Object.values(ResurrectionResolution)).makeOptionMandatory())
  .option("--yes", "Confirm classification without prompting")
  .option("--json", "Print machine-readable JSON")
  .action(resolveResurrection);
resurrectionCommand.command("check")
  .description("Compare observed SHA-256 fingerprints with active tombstones")
  .requiredOption("--project-id <id>", "Project ID")
  .requiredOption("--fingerprint-digest <digest...>", "Observed SHA-256 digest(s); source contents are never sent")
  .option("--json", "Print machine-readable JSON")
  .action(checkResurrections);
resurrectionCommand.command("list")
  .description("List recorded resurrection events for a project")
  .requiredOption("--project-id <id>", "Project ID")
  .option("--limit <number>", `Page size (1-${LIMITS.pageSizeMax})`, String(LIMITS.pageSizeDefault))
  .option("--offset <number>", "Page offset", "0")
  .option("--json", "Print machine-readable JSON")
  .action(listResurrections);
const receiptCommand = program.command("receipt").description("Issue and verify signed deletion receipts");
receiptCommand.command("issue <deletion-id>")
  .description("Create a signed receipt for a recorded deletion request")
  .option("--json", "Print machine-readable JSON")
  .action(issueReceipt);
receiptCommand.command("get <receipt-id>")
  .description("Verify and inspect a stored deletion receipt")
  .option("--json", "Print machine-readable JSON")
  .action(showReceipt);
receiptCommand.command("verify <receipt-id>")
  .description("Verify a receipt digest and signature")
  .option("--json", "Print machine-readable JSON")
  .action(showReceipt);
receiptCommand.command("download <receipt-id>")
  .description("Save a receipt integrity response without overwriting an existing file")
  .requiredOption("--output <path>", "New file path for the receipt JSON")
  .action(downloadReceipt);
const projectCommand = program.command("project").description("Manage projects in the selected organization");
projectCommand.command("inspect <project-id>")
  .description("Inspect a project in the selected organization")
  .option("--json", "Print machine-readable JSON")
  .action(inspectProject);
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
const demoCommand = program.command("demo").description("Create clearly labelled synthetic demo data");
demoCommand.command("seed")
  .description("Create a synthetic employee-001 RAG lineage scenario")
  .option("--json", "Print machine-readable JSON")
  .action(seedDemoScenario);

try {
  await program.parseAsync(process.argv);
} catch (error) {
  const exitCode = typeof error === "object" && error && "exitCode" in error
    ? Number(error.exitCode)
    : 1;
  if (exitCode !== 0) console.error(JSON.stringify(formatCliError(error)));
  process.exitCode = Number.isInteger(exitCode) ? exitCode : 1;
}
