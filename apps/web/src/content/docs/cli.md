# CLI reference

The CLI described here is a proposed interface. No Afterimage CLI, API or deletion workflow is implemented yet; command examples are illustrative and cannot currently be run.

## Authentication

The authentication flow below is a proposal only; the current preview has no login service or token handling.

```sh
afterimage login
```

The proposed CLI would use a device sign-in flow and a scoped token for an organization.

## Commands

| Command                                 | Description                                                        |
| --------------------------------------- | ------------------------------------------------------------------ |
| `afterimage init`                       | Create or link a project in the current directory                  |
| `afterimage connect`                    | Register a connector for a storage, vector, search or cache system |
| `afterimage sources list`               | List sources and their artifact counts                             |
| `afterimage delete --source <id>`       | Create a deletion request                                          |
| `afterimage status <request>`           | Show attempts and state for a request                              |
| `afterimage verify --request <request>` | Run verification checks                                            |
| `afterimage receipt <request>`          | Print or save the receipt                                          |

## Common flags

| Flag                      | Applies to | Description                                         |
| ------------------------- | ---------- | --------------------------------------------------- |
| `--project <name>`        | all        | Target a project other than the linked one          |
| `--reason <text>`         | delete     | Reason or ticket reference, never document contents |
| `--dry-run`               | delete     | Preview the scope without creating a request        |
| `--idempotency-key <key>` | delete     | Make retries return the original request            |
| `--output <file>`         | receipt    | Write the receipt JSON to a file                    |
| `--json`                  | all        | Machine-readable output                             |

## Exit codes

| Code | Meaning                         |
| ---- | ------------------------------- |
| 0    | Success                         |
| 1    | Validation or usage error       |
| 2    | Blocked by policy or legal hold |
| 3    | Verification found a match      |
| 4    | Verification inconclusive       |

## Using the CLI in CI

```sh
afterimage verify --request "$REQUEST_ID" --json
```

Exit code 3 lets a pipeline fail when deleted data is still retrievable.
