import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  canAccessPath,
  getDefaultHomePath,
  getRequiredPermissionForPath,
  getUserPermissions,
  hasPermission,
  isAdminOnlyPath,
  isFullAccessUser,
} from '../../utils/authPermissions';
import RestrictedAccessView from './RestrictedAccessView';
import StaffPermissionsNotice from './StaffPermissionsNotice';

/**
 * Staff: only Properties, Banners, and Support require role permissions.
 * Other routes are open. Restricted modules without permission show profile permissions.
 */
export default function PermissionGate({ children }) {
  const { user, meLoaded, meLoading } = useSelector((state) => state.auth);
  const location = useLocation();
  const pathname = location.pathname;

  if (meLoading && !meLoaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (isAdminOnlyPath(pathname) && !isFullAccessUser(user)) {
    return <Navigate to={getDefaultHomePath(user)} replace />;
  }

  const requiredPermission = getRequiredPermissionForPath(pathname);

  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    return <RestrictedAccessView requiredPermission={requiredPermission} />;
  }

  const showStaffNotice =
    requiredPermission &&
    user?.accountType === 'staff' &&
    !isFullAccessUser(user) &&
    hasPermission(user, requiredPermission);

  return (
    <>
      {showStaffNotice && (
        <StaffPermissionsNotice
          modulePermission={requiredPermission}
          permissions={getUserPermissions(user)}
          role={user?.role}
        />
      )}
      {children}
    </>
  );
}
