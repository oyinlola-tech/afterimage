export const CLI_ERROR_CODES = {
  Unexpected: "cli_error",
  Configuration: "configuration_error",
  Authentication: "authentication_error",
  Runtime: "runtime_error",
  Cancelled: "cancelled",
} as const;

export type CliErrorCode = (typeof CLI_ERROR_CODES)[keyof typeof CLI_ERROR_CODES];

export class CliError extends Error {
  constructor(readonly code: CliErrorCode, message: string) {
    super(message);
    this.name = "CliError";
  }
}

export function throwCliError(code: CliErrorCode, message: string): never {
  throw new CliError(code, message);
}
