import { PackageOpen } from 'lucide-react';
import Button from './Button';

/**
 * Generic empty-state illustration with optional CTA.
 */
export function EmptyState({
  icon: Icon = PackageOpen,
  title = 'Nothing here yet',
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 text-center gap-4 ${className}`}>
      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
        <Icon size={30} className="text-slate-400" />
      </div>
      <div className="space-y-1 max-w-xs">
        <h3 className="font-semibold text-slate-700">{title}</h3>
        {description && <p className="text-sm text-slate-400">{description}</p>}
      </div>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export default EmptyState;
