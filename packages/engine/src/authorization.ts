export function hasPermission<R extends string, P extends string>(
  grants: Readonly<Record<R, readonly P[]>>,
  role: R,
  permission: P,
): boolean {
  return grants[role]?.includes(permission) ?? false;
}
