import { Search, Download, Clock, CheckCircle, XCircle, Filter, EyeOff } from 'lucide-react';
import Select from '../ui/Select';
import { apBtnAction } from '../../adminPanelTw';

export const selectFieldClass =
  '!bg-white !border-slate-200 hover:!border-slate-300 !rounded-xl focus:!ring-4 focus:!ring-primary/5 focus:!border-primary/20 transition-all !py-2.5 !text-md !font-medium !shadow-sm cursor-pointer';

export const selectLabelClass = '!font-semibold !text-slate-500';

const KPI_THEMES = {
  processing: { icon: Clock, style: 'bg-[#F0F7F4] text-primary ring-primary/15' },
  verified: { icon: CheckCircle, style: 'bg-emerald-50 text-emerald-600 ring-emerald-100' },
  rejected: { icon: XCircle, style: 'bg-rose-50 text-rose-600 ring-rose-100' },
  draft: { icon: Filter, style: 'bg-slate-100 text-slate-500 ring-slate-200' },
  inactive: { icon: EyeOff, style: 'bg-slate-100 text-slate-600 ring-slate-200' },
};

function KpiTile({ label, value, themeKey }) {
  const theme = KPI_THEMES[themeKey] || KPI_THEMES.processing;
  const Icon = theme.icon;
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-lg ring-1 ${theme.style}`}>
        <Icon size={18} />
      </div>
      <p className="text-2xl font-bold tabular-nums leading-none text-slate-900">
        {Number(value).toLocaleString()}
      </p>
      <p className="mt-1.5 text-md font-medium text-slate-500">{label}</p>
    </div>
  );
}

export default function PropertyListShell({
  eyebrow = 'Property listings',
  title,
  subtitle,
  totalCount = 0,
  onExport,
  kpis = [],
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search by project name, vendor, or city…',
  categoryOptions,
  categoryValue,
  onCategoryChange,
  statusOptions,
  statusValue,
  onStatusChange,
  children,
}) {
  const kpiGridClass =
    kpis.length >= 5
      ? 'grid-cols-2 lg:grid-cols-5'
      : kpis.length === 1
        ? 'grid-cols-1 sm:max-w-xs'
        : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="space-y-6 pb-20">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-primary via-[#034432] to-[#C5A880]" />
        <div className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{eyebrow}</p>
            <h1 className="text-xl font-bold text-slate-900">{title}</h1>
            <p className="mt-1 text-md font-medium text-slate-500">
              {subtitle}
              {totalCount > 0 && (
                <span className="ml-1 font-semibold text-primary">· {totalCount.toLocaleString()} shown</span>
              )}
            </p>
          </div>
          {onExport && (
            <button type="button" onClick={onExport} className={`${apBtnAction} shrink-0`}>
              <Download size={16} />
              Export CSV
            </button>
          )}
        </div>
      </div>

      {kpis.length > 0 && (
        <div className={`grid gap-4 ${kpiGridClass}`}>
          {kpis.map(kpi => (
            <KpiTile key={kpi.label} label={kpi.label} value={kpi.value} themeKey={kpi.themeKey} />
          ))}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-md flex-1">
              <label className="mb-2 block text-md font-semibold text-slate-500">Search properties</label>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-md outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/20"
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={e => onSearchChange(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              {categoryOptions && (
                <div className="w-40">
                  <Select
                    label="Category"
                    value={categoryValue}
                    onChange={e => onCategoryChange(e.target.value)}
                    options={categoryOptions}
                    placeholder={null}
                    className={selectFieldClass}
                    labelClassName={selectLabelClass}
                  />
                </div>
              )}
              {statusOptions && onStatusChange && (
                <div className="w-40">
                  <Select
                    label="Status"
                    value={statusValue}
                    onChange={e => onStatusChange(e.target.value)}
                    options={statusOptions}
                    placeholder={null}
                    className={selectFieldClass}
                    labelClassName={selectLabelClass}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
