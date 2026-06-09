import { useSelector } from 'react-redux';
import {
  hasPermission,
  isFullAccessUser,
  getUserPermissions,
  canAccessPath,
  getDefaultHomePath,
} from '../utils/authPermissions';

export function useAuth() {
  const auth = useSelector((state) => state.auth);
  const user = auth.user;

  return {
    ...auth,
    user,
    isAdmin: auth.accountType === 'admin',
    isStaff: auth.accountType === 'staff',
    isFullAccess: isFullAccessUser(user),
    permissions: getUserPermissions(user),
    hasPermission: (permission) => hasPermission(user, permission),
    canAccessPath: (path) => canAccessPath(user, path),
    homePath: getDefaultHomePath(user),
  };
}

export default useAuth;
