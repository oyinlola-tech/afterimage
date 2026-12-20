import { Permission, Role } from "../enums";

const read = [
  Permission.ProjectRead,
  Permission.ConnectorRead,
  Permission.LineageRead,
  Permission.DeletionRead,
  Permission.ReceiptRead,
  Permission.ResurrectionRead,
];

const operate = [
  ...read,
  Permission.SourceManage,
  Permission.LineageWrite,
  Permission.DeletionRequest,
  Permission.DeletionExecute,
  Permission.VerificationRun,
  Permission.ReceiptIssue,
  Permission.ResurrectionCheck,
];

const administer = [
  ...operate,
  Permission.ProjectManage,
  Permission.ConnectorManage,
  Permission.SourceHoldManage,
  Permission.AuditRead,
  Permission.ResurrectionResolve,
];

export const ROLE_PERMISSIONS: Readonly<Record<Role, readonly Permission[]>> = {
  [Role.Owner]: [...administer, Permission.OrganizationManage],
  [Role.Admin]: administer,
  [Role.Operator]: operate,
  [Role.Auditor]: [...read, Permission.AuditRead],
};
