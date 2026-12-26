import { forwardRef } from 'react';
import { AlertCircle } from 'lucide-react';

/**
 * Controlled text input with label, error, and icon support.
 */
export const Input = forwardRef(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    className = '',
    containerClassName = '',
    required,
    id,
    ...props
  },
  ref
) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
          {required && <span className="text-danger-500 ml-0.5">*</span>}
        </label>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={[
            'input-base',
            leftIcon  ? 'pl-10' : '',
            rightIcon ? 'pr-10' : '',
            error     ? 'input-error' : '',
            className,
          ].join(' ')}
          {...props}
        />

        {rightIcon && (
          <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {rightIcon}
          </span>
        )}
      </div>

      {error && (
        <p id={`${inputId}-error`} role="alert" className="flex items-center gap-1.5 text-xs text-danger-600">
          <AlertCircle size={12} className="shrink-0" />
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${inputId}-hint`} className="text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
});

/**
 * Textarea variant.
 */
export const Textarea = forwardRef(function Textarea(
  { label, error, hint, className = '', containerClassName = '', required, id, rows = 4, ...props },
  ref
) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
          {required && <span className="text-danger-500 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={!!error}
        className={['input-base resize-none', error ? 'input-error' : '', className].join(' ')}
        {...props}
      />
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs text-danger-600">
          <AlertCircle size={12} className="shrink-0" />
          {error}
        </p>
      )}
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
});

/**
 * Select dropdown variant.
 */
export const Select = forwardRef(function Select(
  { label, error, hint, className = '', containerClassName = '', required, id, children, ...props },
  ref
) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className={`space-y-1.5 ${containerClassName}`}>
      {label && (
        <label htmlFor={inputId} className="label-base">
          {label}
          {required && <span className="text-danger-500 ml-0.5">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={inputId}
        aria-invalid={!!error}
        className={['input-base appearance-none cursor-pointer', error ? 'input-error' : '', className].join(' ')}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-xs text-danger-600">
          <AlertCircle size={12} className="shrink-0" />
          {error}
        </p>
      )}
      {hint && !error && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
});

export default Input;
