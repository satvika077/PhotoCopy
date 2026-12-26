import { createPortal } from 'react-dom';
import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useToast } from '@context/ToastContext';

const STYLES = {
  success: {
    wrapper: 'bg-white border-l-4 border-success-500',
    icon:    <CheckCircle2 size={20} className="text-success-500 shrink-0" />,
    title:   'text-success-700',
  },
  error: {
    wrapper: 'bg-white border-l-4 border-danger-500',
    icon:    <XCircle size={20} className="text-danger-500 shrink-0" />,
    title:   'text-danger-700',
  },
  info: {
    wrapper: 'bg-white border-l-4 border-primary-500',
    icon:    <Info size={20} className="text-primary-500 shrink-0" />,
    title:   'text-primary-700',
  },
  warning: {
    wrapper: 'bg-white border-l-4 border-warning-500',
    icon:    <AlertTriangle size={20} className="text-warning-500 shrink-0" />,
    title:   'text-warning-700',
  },
};

function ToastItem({ id, message, type }) {
  const { dismiss } = useToast();
  const style = STYLES[type] ?? STYLES.info;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={[
        'flex items-start gap-3 px-4 py-3.5 rounded-xl shadow-medium min-w-[300px] max-w-sm animate-slide-in-right',
        style.wrapper,
      ].join(' ')}
    >
      {style.icon}
      <p className={`flex-1 text-sm font-medium ${style.title} leading-snug`}>{message}</p>
      <button
        onClick={() => dismiss(id)}
        aria-label="Dismiss notification"
        className="p-0.5 rounded text-slate-400 hover:text-slate-600 transition-colors shrink-0"
      >
        <X size={15} />
      </button>
    </div>
  );
}

/**
 * Renders the global toast stack in a portal at bottom-right.
 * Mount once in the app root — no props needed.
 */
export function ToastContainer() {
  const { toasts } = useToast();

  return createPortal(
    <div
      aria-label="Notifications"
      className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 items-end"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} {...t} />
      ))}
    </div>,
    document.body
  );
}

export default ToastContainer;
