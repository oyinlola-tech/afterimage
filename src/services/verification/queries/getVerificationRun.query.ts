import { ROLE_PERMISSIONS } from "../../../constants";
import { Permission } from "../../../enums";
import { forbidden, notFound } from "../../../errors";
import type { TenantRepository } from "../../../interfaces";
import type { VerificationRun } from "../../../models";
import type { TenantContext } from "../../../types";
import { idParamSchema, parseInput } from "../../../validators";

export async function getVerificationRunQuery(
  context: TenantContext,
  input: unknown,
  repositories: { verificationRuns: Pick<TenantRepository<VerificationRun>, "findById"> },
): Promise<VerificationRun> {
  if (!ROLE_PERMISSIONS[context.role].includes(Permission.DeletionRead)) throw forbidden();
  const { id } = parseInput(idParamSchema, input);
  const run = await repositories.verificationRuns.findById(context.organizationId, id);
  if (!run) throw notFound("Verification run");
  return run;
}
