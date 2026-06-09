import LogoIcon from './LogoIcon';

export default function BrandMark({ collapsed = false, size = 'md' }) {
  const iconBox = size === 'sm' ? 'h-9 w-9 rounded-xl' : 'h-11 w-11 rounded-2xl';
  const iconSize = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6';

  if (collapsed) {
    return (
      <span
        className={`sidebar-brand-icon ${iconBox} mx-auto border border-[rgb(197,168,128,0.35)]`}
      >
        <LogoIcon className={iconSize} />
      </span>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className={`sidebar-brand-icon ${iconBox}`}>
        <LogoIcon className={iconSize} />
      </span>
      <div className="min-w-0">
        <p className="text-md font-bold leading-tight text-slate-900">
          Yukthi <span className="sidebar-brand-word">Properties</span>
        </p>
        <p className="mt-0.5 text-2xs font-semibold uppercase tracking-wider text-slate-500">
          Administration
        </p>
      </div>
    </div>
  );
}
