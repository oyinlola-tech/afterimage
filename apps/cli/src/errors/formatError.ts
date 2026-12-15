import { AfterimageApiError } from "@afterimage/sdk";
import { CLI_ERROR_MESSAGES } from "../constants";
import { CLI_ERROR_CODES, CliError } from "./cli.errors";

export function formatCliError(error: unknown): { error: { code: string; message: string; status?: number } } {
  if (error instanceof AfterimageApiError) {
    return { error: { code: error.code, message: error.message, status: error.status } };
  }
  if (error instanceof CliError) {
    return { error: { code: error.code, message: error.message } };
  }
  return {
    error: {
      code: CLI_ERROR_CODES.Unexpected,
      message: error instanceof Error ? error.message : CLI_ERROR_MESSAGES.Unexpected,
    },
  };
}
