import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { getDefaultHomePath } from '../../utils/authPermissions';

export default function RestrictedAccessView({ requiredPermission }) {
  const { user, permissions, isStaff } = useAuth();
  const homePath = getDefaultHomePath(user);
  const roleName = user?.role || 'Staff';

  return (
    <div className="flex min-h-[50vh] items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-xl border border-primary/20 bg-primary-50/80 p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-100 text-primary">
          <ShieldAlert size={28} />
        </div>
        <h2 className="text-lg font-semibold text-slate-900">Access restricted</h2>
        <p className="mt-2 text-md text-slate-600">
          <span className="font-semibold text-slate-800">{requiredPermission}</span> permission is
          required to open this section.
        </p>

        {isStaff && (
          <div className="mt-6 rounded-lg border border-primary/15 bg-white p-4 text-left">
            <p className="text-md font-semibold text-slate-800">From your profile</p>
            <p className="mt-1 text-md text-slate-500">
              Role: <span className="font-medium text-slate-700">{roleName}</span>
            </p>
            <p className="mt-3 text-md font-semibold text-slate-700">Your assigned permissions</p>
            {permissions.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {permissions.map((perm) => (
                  <li
                    key={perm}
                    className="rounded-md bg-primary/10 px-2.5 py-1 text-md font-semibold text-primary"
                  >
                    {perm}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-md text-slate-500">No module permissions assigned yet.</p>
            )}
            <p className="mt-3 text-md text-slate-500">
              Ask an administrator to add{' '}
              <span className="font-medium text-slate-700">{requiredPermission}</span> to your role
              if you need this screen.
            </p>
          </div>
        )}

        <Link
          to={homePath}
          className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2.5 text-md font-semibold text-white hover:bg-primary/90"
        >
          Go to home
        </Link>
      </div>
    </div>
  );
}
