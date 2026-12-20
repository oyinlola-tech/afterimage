import { cancel, confirm, isCancel } from "@clack/prompts";
import { CLI_ERROR_CODES, CLI_ERROR_MESSAGES, throwCliError } from "../errors";

export async function confirmDestructiveAction(
  message: string,
  confirmed: boolean,
  isInteractive = Boolean(process.stdin.isTTY),
): Promise<void> {
  if (confirmed) return;
  if (!isInteractive) {
    throwCliError(CLI_ERROR_CODES.Configuration, CLI_ERROR_MESSAGES.DestructiveConfirmationRequired);
  }
  const accepted = await confirm({ message });
  if (isCancel(accepted) || !accepted) {
    cancel(CLI_ERROR_MESSAGES.DestructiveActionCancelled);
    throwCliError(CLI_ERROR_CODES.Cancelled, CLI_ERROR_MESSAGES.DestructiveActionCancelled);
  }
}
