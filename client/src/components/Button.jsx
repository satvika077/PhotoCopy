import { Loader2 } from 'lucide-react';

const variants = {
  primary:   'bg-primary-600 hover:bg-primary-700 text-white shadow-sm hover:shadow-md active:scale-[0.98]',
  secondary: 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm hover:shadow-md active:scale-[0.98]',
  danger:    'bg-danger-600 hover:bg-danger-700 text-white shadow-sm hover:shadow-md active:scale-[0.98]',
  ghost:     'bg-transparent hover:bg-slate-100 text-slate-600',
  accent:    'bg-accent-500 hover:bg-accent-600 text-white shadow-sm hover:shadow-md active:scale-[0.98]',
  success:   'bg-success-600 hover:bg-success-700 text-white shadow-sm',
};

const sizes = {
  xs:  'px-2.5 py-1 text-xs rounded-lg',
  sm:  'px-3.5 py-1.5 text-sm rounded-xl',
  md:  'px-5 py-2.5 text-sm rounded-xl',
  lg:  'px-6 py-3 text-base rounded-xl',
  xl:  'px-8 py-4 text-base rounded-2xl',
};

/**
 * Primary button component.
 *
 * @param {'primary'|'secondary'|'danger'|'ghost'|'accent'|'success'} variant
 * @param {'xs'|'sm'|'md'|'lg'|'xl'} size
 * @param {boolean} loading
 * @param {boolean} fullWidth
 * @param {React.ReactNode} leftIcon
 * @param {React.ReactNode} rightIcon
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  className = '',
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={[
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
        variants[variant] ?? variants.primary,
        sizes[size] ?? sizes.md,
        fullWidth ? 'w-full' : '',
        isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin shrink-0" />
      ) : leftIcon ? (
        <span className="shrink-0">{leftIcon}</span>
      ) : null}
      {children}
      {!loading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
}

export default Button;
