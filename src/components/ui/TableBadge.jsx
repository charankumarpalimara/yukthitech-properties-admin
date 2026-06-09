import { TABLE_BADGE, statusTone, statusDot, roleTone, planTone, priorityTone, ticketStatusTone, NEUTRAL_BADGE } from './tableBadges';

const variantResolvers = {
  status: statusTone,
  role: roleTone,
  plan: planTone,
  priority: priorityTone,
  ticket: ticketStatusTone,
  neutral: () => NEUTRAL_BADGE,
};

/**
 * Light pill for DataTable cells. variant: status | role | plan | priority | ticket | neutral
 */
export default function TableBadge({ children, variant = 'status', tone, dot, className = '' }) {
  const label = children ?? '';
  const resolvedTone = tone ?? (variantResolvers[variant] || statusTone)(label);
  const showDot = dot ?? variant === 'status';

  return (
    <span className={`${TABLE_BADGE} ${resolvedTone} ${className}`.trim()}>
      {showDot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDot(label)}`} />}
      {label}
    </span>
  );
}
