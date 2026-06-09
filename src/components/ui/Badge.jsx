const variantClasses = {
  green: 'badge-green',
  amber: 'badge-amber',
  primary: 'badge-primary',
  gold: 'badge-gold',
  red: 'badge-red',
  blue: 'badge-blue',
  slate: 'badge-slate',
  violet: 'badge-violet',
  rose: 'badge-rose',
  indigo: 'badge-indigo',
  sky: 'badge-sky',
  orange: 'badge-orange',
};

const statusVariants = {
  Active: 'green',
  Inactive: 'slate',
  Suspended: 'red',
  Pending: 'amber',
  Expired: 'red',
  Rejected: 'red',
  Basic: 'slate',
  Standard: 'primary',
  Premium: 'blue',
};

export default function Badge({ children, variant }) {
  const v = variant || statusVariants[children] || 'slate';
  return (
    <span className={variantClasses[v] || 'badge badge-slate'}>
      {children}
    </span>
  );
}
