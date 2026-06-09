import { Shield } from 'lucide-react';

/** Shown on Properties / Banners / Support when staff has access — lists permissions from profile */
export default function StaffPermissionsNotice({ modulePermission, permissions, role }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-md">
      <Shield size={16} className="shrink-0 text-primary" />
      <span className="font-semibold text-slate-800">Your access</span>
      {role && (
        <span className="text-slate-500">
          · Role: <span className="font-medium text-slate-700">{role}</span>
        </span>
      )}
      <span className="text-slate-500">· Permissions:</span>
      {permissions.map((perm) => (
        <span
          key={perm}
          className={`rounded-md px-2 py-0.5 font-semibold ${
            perm === modulePermission
              ? 'bg-primary text-white'
              : 'bg-white border border-slate-200 text-slate-600'
          }`}
        >
          {perm}
        </span>
      ))}
    </div>
  );
}
