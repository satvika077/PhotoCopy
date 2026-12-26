import { Check } from 'lucide-react';

/**
 * Horizontal step progress indicator for multi-step flows.
 *
 * @param {string[]} steps - Array of step labels
 * @param {number} current - 0-indexed current step
 */
export function StepIndicator({ steps, current }) {
  return (
    <nav aria-label="Progress" className="w-full">
      <ol className="flex items-center">
        {steps.map((label, i) => {
          const isComplete = i < current;
          const isActive   = i === current;
          const isLast     = i === steps.length - 1;

          return (
            <li key={label} className={`flex items-center ${isLast ? '' : 'flex-1'}`}>
              {/* Circle */}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  aria-current={isActive ? 'step' : undefined}
                  className={[
                    'w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300',
                    isComplete ? 'step-complete shadow-sm'  : '',
                    isActive   ? 'step-active shadow-glow'  : '',
                    !isComplete && !isActive ? 'step-pending' : '',
                  ].join(' ')}
                >
                  {isComplete ? <Check size={16} strokeWidth={2.5} /> : <span>{i + 1}</span>}
                </div>
                <span
                  className={[
                    'text-xs font-medium whitespace-nowrap hidden sm:block',
                    isActive   ? 'text-primary-700' : '',
                    isComplete ? 'text-success-600' : '',
                    !isComplete && !isActive ? 'text-slate-400' : '',
                  ].join(' ')}
                >
                  {label}
                </span>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div
                  className={[
                    'flex-1 h-0.5 mx-2 transition-all duration-300',
                    i < current ? 'bg-success-400' : 'bg-slate-200',
                  ].join(' ')}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default StepIndicator;
