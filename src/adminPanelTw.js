/** Tailwind class bundles for admin panel — use instead of one-off tiny uppercase styles */

export const apPage = 'space-y-6 pb-16';

export const apCard = 'bg-white rounded-lg border border-slate-200 shadow-sm';

export const apCardPad = 'p-6';

export const apTitle = 'text-xl font-semibold text-slate-900 leading-tight';

export const apSubtitle = 'text-md font-medium text-slate-500 mt-1';

export const apSectionTitle = 'text-md font-semibold text-slate-900';

export const apLabel = 'block text-md font-semibold text-slate-500 mb-1.5';

export const apInput =
  'w-full px-3 py-2 border border-slate-300 rounded-md text-md font-normal text-slate-900 placeholder:text-slate-400 bg-white outline-none transition-colors focus:border-primary focus:ring-1 focus:ring-primary/20';

export const apInputDisabled =
  'w-full px-3 py-2 border border-slate-300 rounded-md text-md font-normal text-slate-500 bg-slate-50 cursor-not-allowed outline-none';

export const apReadonly =
  'flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-md border border-slate-200 text-md font-medium text-slate-700';

export const apBtnPrimary = 'btn-admin-primary gap-2';

/** Standard green CTA — uses CSS variables, not Tailwind bg-primary */
export const apBtnAction = 'btn-page-action gap-2 font-bold';

export const apBtnSecondary =
  'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-md font-semibold bg-white border border-slate-300 text-slate-600 hover:bg-slate-50 transition-colors';
