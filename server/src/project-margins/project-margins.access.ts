// MARGIN is highly sensitive: visible only to system roles (ADMIN) and roles explicitly
// granted the "project_margin" capability in Admin → Pages. Fail-closed.
export const PROJECT_MARGIN_PAGE_KEY = 'project_margin';

export function canAccessProjectMargin(user: any): boolean {
  const role = user?.role;
  if (!role) return false;
  if (role.isSystem) return true;
  return Array.isArray(role.rolePageAccess)
    && role.rolePageAccess.some((pa: any) => pa?.page?.key === PROJECT_MARGIN_PAGE_KEY && pa.hasAccess);
}
