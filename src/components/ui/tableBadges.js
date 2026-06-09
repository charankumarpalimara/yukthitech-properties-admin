/** Light table pills — 14px, medium weight, no uppercase borders */

export const TABLE_BADGE =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-md font-medium capitalize';

export function statusTone(status) {
  const s = (status ?? '').toString().toLowerCase().replace(/\s+/g, '-');
  if (['active', 'verified', 'published', 'completed', 'resolved', 'paid', 'success', 'true'].includes(s)) {
    return 'text-emerald-700 bg-emerald-50';
  }
  if (['suspended', 'rejected', 'inactive', 'failed', 'cancelled', 'canceled', 'expired', 'false'].includes(s)) {
    return 'text-rose-600 bg-rose-50';
  }
  if (['pending', 'processing', 'draft', 'open', 'not-verified', 'unverified'].includes(s)) {
    return 'text-primary bg-primary-50';
  }
  if (s === 'in-progress') return 'text-primary bg-primary-50';
  return 'text-slate-600 bg-slate-100/80';
}

export function statusDot(status) {
  const s = (status ?? '').toString().toLowerCase().replace(/\s+/g, '-');
  if (['active', 'verified', 'published', 'completed', 'resolved', 'paid', 'success', 'true'].includes(s)) {
    return 'bg-emerald-500';
  }
  if (['suspended', 'rejected', 'inactive', 'failed', 'cancelled', 'canceled', 'expired', 'false'].includes(s)) {
    return 'bg-rose-500';
  }
  if (['pending', 'processing', 'draft', 'open', 'in-progress', 'not-verified', 'unverified'].includes(s)) {
    return 'bg-primary';
  }
  return 'bg-slate-400';
}

export function roleTone(role) {
  const r = (role ?? '').toString();
  if (r === 'Agent') return 'text-blue-700 bg-blue-50/80';
  if (r === 'Seller' || r === 'Owner') return 'text-emerald-700 bg-emerald-50/80';
  if (r === 'Builder') return 'text-gold-700 bg-gold-50/80';
  if (r === 'Buyer') return 'text-purple-700 bg-purple-50/80';
  return 'text-slate-600 bg-slate-100/80';
}

export function planTone(name) {
  const n = (name ?? '').toString().toLowerCase();
  if (n.includes('premium')) return 'text-purple-700 bg-purple-50/80';
  if (n.includes('gold')) return 'text-gold-700 bg-gold-50/80';
  if (n.includes('pro') || n.includes('business')) return 'text-indigo-700 bg-indigo-50/80';
  return 'text-slate-600 bg-slate-100/80';
}

export function priorityTone(priority) {
  const p = (priority ?? '').toString().toLowerCase();
  if (p === 'high') return 'text-rose-600 bg-rose-50';
  if (p === 'medium') return 'text-amber-700 bg-amber-50';
  if (p === 'low') return 'text-blue-700 bg-blue-50/80';
  return 'text-slate-600 bg-slate-100/80';
}

export function ticketStatusTone(status) {
  const s = (status ?? 'open').toString().toLowerCase();
  if (s === 'open') return 'text-indigo-700 bg-indigo-50';
  if (s === 'in-progress') return 'text-amber-700 bg-amber-50';
  if (s === 'resolved' || s === 'closed') return 'text-emerald-700 bg-emerald-50';
  return statusTone(status);
}

export const NEUTRAL_BADGE = 'text-slate-600 bg-slate-100/80';

/** Table money columns — readable, not headline-bold */
export const TABLE_PRICE = 'text-md font-medium text-slate-700 tabular-nums';

/** Totals / revenue in the same table */
export const TABLE_PRICE_EMPHASIS = 'text-md font-semibold text-slate-800 tabular-nums';
