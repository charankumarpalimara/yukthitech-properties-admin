export const STATUS_BADGE = {
  verified: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  rejected: 'border-rose-200 bg-rose-50 text-rose-700',
  processing: 'border-primary/20 bg-[#F0F7F4] text-primary',
  pending: 'border-primary/20 bg-[#F0F7F4] text-primary',
  draft: 'border-slate-200 bg-slate-100 text-slate-600',
  inactive: 'border-slate-200 bg-slate-100 text-slate-600',
};

const ALERT_STYLES = {
  error: { wrap: 'border-rose-100 bg-rose-50/90', icon: 'bg-white text-rose-600 ring-rose-100', title: 'text-rose-900', body: 'text-rose-800' },
  warning: { wrap: 'border-amber-100 bg-amber-50/90', icon: 'bg-white text-amber-600 ring-amber-100', title: 'text-amber-900', body: 'text-amber-800' },
  info: { wrap: 'border-indigo-100 bg-indigo-50/90', icon: 'bg-white text-indigo-600 ring-indigo-100', title: 'text-indigo-900', body: 'text-indigo-800' },
};

export function DetailPanel({ eyebrow, title, action, children, bodyClass = 'p-5', accent = false }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {accent && <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />}
      {(title || eyebrow || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{eyebrow}</p>
            )}
            {title && <h3 className="text-md font-bold text-slate-900">{title}</h3>}
          </div>
          {action}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </div>
  );
}

export function SectionTitle({ icon: Icon, children }) {
  return (
    <h4 className="mb-4 flex items-center gap-2 text-md font-bold text-slate-900">
      {Icon && (
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F7F4] text-primary ring-1 ring-primary/10">
          <Icon size={15} strokeWidth={1.75} />
        </span>
      )}
      {children}
    </h4>
  );
}

export function AlertBanner({ variant = 'info', icon: Icon, title, badge, children }) {
  const s = ALERT_STYLES[variant] || ALERT_STYLES.info;
  return (
    <div className={`flex gap-3 rounded-xl border p-4 ${s.wrap}`}>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${s.icon}`}>
        <Icon size={18} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <h4 className={`text-md font-bold ${s.title}`}>{title}</h4>
          {badge}
        </div>
        <div className={`text-md font-medium leading-relaxed ${s.body}`}>{children}</div>
      </div>
    </div>
  );
}

export function SpecRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
      <span className="text-md font-medium text-slate-500">{label}</span>
      <span className="text-md font-bold capitalize text-slate-900">{value}</span>
    </div>
  );
}

export function InfoField({ label, value, className = '' }) {
  return (
    <div className={className}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-md font-bold text-slate-900">{value || '—'}</p>
    </div>
  );
}

export function StatPill({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-center shadow-sm">
      <p className="text-[10px] font-semibold leading-tight text-slate-500">{label}</p>
      <p className="mt-1 truncate text-sm font-bold text-slate-800">{value || 'N/A'}</p>
    </div>
  );
}
