const sizeClasses = {
  sm: 'w-8 h-8 text-md',
  md: 'w-8 h-8 text-md',
  lg: 'w-10 h-10 text-md',
  xl: 'w-16 h-16 text-base',
  '2xl': 'w-24 h-24 text-2xl',
  '3xl': 'w-32 h-32 text-3xl',
};

const colorPalette = [
  'from-primary-600 to-primary-900',
  'from-gold-500 to-gold-700',
  'from-blue-400 to-blue-600',
  'from-emerald-400 to-emerald-600',
  'from-violet-400 to-violet-600',
  'from-rose-400 to-rose-600',
  'from-teal-400 to-teal-600',
  'from-indigo-400 to-indigo-600',
];

function getColor(initials) {
  if (!initials) return colorPalette[0];
  const code = initials.charCodeAt(0) + (initials.charCodeAt(1) || 0);
  return colorPalette[code % colorPalette.length];
}

export default function Avatar({ src, initials, size = 'md', className = '' }) {
  const sizeClass = sizeClasses[size] || sizeClasses.md;
  const gradient = getColor(initials);

  // If image URL is provided, show image
  if (src) {
    return (
      <img
        src={src}
        alt="Avatar"
        className={`${sizeClass} rounded-full object-cover flex-shrink-0 ${className}`}
      />
    );
  }

  // Fallback to initials with gradient
  const displayInitials = initials || '?';
  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center flex-shrink-0 ${className}`}>
      <span className="text-white font-semibold">{displayInitials}</span>
    </div>
  );
}
