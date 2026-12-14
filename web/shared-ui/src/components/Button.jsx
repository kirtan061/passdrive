import React from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-racing-green text-white hover:bg-racing-green-800 active:bg-racing-green-900 shadow-sm hover:shadow-md border border-transparent',
  gold:
    'bg-gold text-white hover:bg-gold-700 active:bg-gold-800 shadow-sm hover:shadow-md border border-transparent',
  outline:
    'bg-transparent text-racing-green border-2 border-racing-green hover:bg-racing-green-50 active:bg-racing-green-100',
  'outline-gold':
    'bg-transparent text-gold-200 border border-gold-400/60 hover:bg-gold-600/20 hover:text-white',
  white:
    'bg-white text-racing-green-800 hover:bg-ivory active:bg-racing-green-50 shadow-sm border border-transparent',
  ghost:
    'bg-transparent text-slateink hover:bg-racing-green-50 hover:text-racing-green',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-sm rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm font-semibold rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-base font-semibold rounded-xl gap-2.5',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  className = '',
  type = 'button',
  disabled = false,
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none whitespace-nowrap';

  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const combined = `${baseClasses} ${variantClass} ${sizeClass} ${className}`.trim();

  if (href) {
    return (
      <a href={href} className={combined} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} className={combined} {...props}>
      {children}
    </button>
  );
}

export default Button;
