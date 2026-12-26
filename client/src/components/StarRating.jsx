import { Star } from 'lucide-react';

/**
 * Read-only star rating display.
 */
export function StarRating({ rating = 0, max = 5, size = 14, showValue = true, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 ${className}`} aria-label={`${rating} out of ${max} stars`}>
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          size={size}
          className={i < Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}
        />
      ))}
      {showValue && <span className="text-sm font-medium text-slate-600 ml-0.5">{Number(rating).toFixed(1)}</span>}
    </span>
  );
}

/**
 * Interactive star rating input.
 */
export function StarRatingInput({ value, onChange, max = 5, size = 22 }) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
      {Array.from({ length: max }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i + 1}
          aria-label={`${i + 1} star${i + 1 > 1 ? 's' : ''}`}
          onClick={() => onChange(i + 1)}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded"
        >
          <Star
            size={size}
            className={
              i < value
                ? 'text-amber-400 fill-amber-400 transition-colors'
                : 'text-slate-300 fill-slate-100 hover:text-amber-300 transition-colors'
            }
          />
        </button>
      ))}
    </div>
  );
}

export default StarRating;
