import { Loader2, Printer } from 'lucide-react';

/**
 * Full-page loading screen shown while auth state initialises.
 */
export function PageLoader({ message = 'Loading QuickPrint…' }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
          <Printer size={20} className="text-white" />
        </div>
        <span className="text-xl font-bold text-slate-800">QuickPrint</span>
      </div>
      <Loader2 size={28} className="text-primary-500 animate-spin" />
      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
}

export default PageLoader;
