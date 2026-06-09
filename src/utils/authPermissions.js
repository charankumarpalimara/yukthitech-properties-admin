import { STAFF_PERMISSION_LIST, STAFF_PERMISSIONS } from '../constants/permissions';

export const isFullAccessUser = (user) =>
  !user ||
  user.isFullAccess === true ||
  user.accountType === 'admin' ||
  user.type === 'admin' ||
  user.permissions === null;

export const getUserPermissions = (user) => {
  if (isFullAccessUser(user)) return STAFF_PERMISSION_LIST;
  return Array.isArray(user?.permissions) ? user.permissions : [];
};

export const hasPermission = (user, permission) => {
  if (!permission) return true;
  if (isFullAccessUser(user)) return true;
  return getUserPermissions(user).includes(permission);
};

/** Only these modules require a role permission for staff */
export const PERMISSION_RESTRICTED_ROUTES = [
  { prefix: '/properties', permission: STAFF_PERMISSIONS.PROPERTIES },
  { prefix: '/banners', permission: STAFF_PERMISSIONS.BANNERS },
  { prefix: '/support', permission: STAFF_PERMISSIONS.SUPPORT_TICKETS },
];

export const ADMIN_ONLY_ROUTE_PREFIXES = ['/staff'];

export const getRequiredPermissionForPath = (pathname) => {
  const path = pathname.split('?')[0];
  const rule = PERMISSION_RESTRICTED_ROUTES.find((r) => path.startsWith(r.prefix));
  return rule?.permission ?? null;
};

export const isAdminOnlyPath = (pathname) => {
  const path = pathname.split('?')[0];
  return ADMIN_ONLY_ROUTE_PREFIXES.some((prefix) => path.startsWith(prefix));
};

/** First allowed route for staff after login */
export const getDefaultHomePath = (user) => {
  if (isFullAccessUser(user)) return '/';
  const perms = getUserPermissions(user);
  if (perms.includes(STAFF_PERMISSIONS.PROPERTIES)) return '/properties/list';
  if (perms.includes(STAFF_PERMISSIONS.BANNERS)) return '/banners/admin';
  if (perms.includes(STAFF_PERMISSIONS.SUPPORT_TICKETS)) return '/support/seller';
  return '/';
};

export const canAccessPath = (user, pathname) => {
  const path = pathname.split('?')[0];

  if (isAdminOnlyPath(path)) {
    return isFullAccessUser(user);
  }

  const required = getRequiredPermissionForPath(path);
  if (required) {
    return hasPermission(user, required);
  }

  return true;
};

export const filterNavItems = (items, user) => {
  if (isFullAccessUser(user)) return items;

  return items
    .map((item) => {
      if (item.adminOnly) return null;

      if (item.children) {
        const children = item.children.filter((child) => {
          if (child.adminOnly) return false;
          if (item.permission) return hasPermission(user, item.permission);
          return true;
        });
        if (children.length === 0) return null;
        if (item.permission && !hasPermission(user, item.permission)) return null;
        return { ...item, children };
      }

      if (item.permission) {
        return hasPermission(user, item.permission) ? item : null;
      }

      return item;
    })
    .filter(Boolean);
};
