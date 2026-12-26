import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';

/**
 * Minimal centered layout for Login / Register / PasswordReset pages.
 * Shows a split: left brand panel (desktop) + right form panel.
 */
export function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen flex">
      {/* Left brand panel — hidden on mobile */}
      <div className="hidden lg:flex lg:w-2/5 xl:w-1/2 bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 relative overflow-hidden flex-col items-center justify-center p-12">
        {/* Decorative circles */}
        <div className="absolute top-[-80px] left-[-80px] w-64 h-64 rounded-full bg-white/5" />
        <div className="absolute bottom-[-60px] right-[-60px] w-96 h-96 rounded-full bg-white/5" />
        <div className="absolute top-1/3 right-[-40px] w-48 h-48 rounded-full bg-white/5" />

        <div className="relative z-10 text-center space-y-6 max-w-md">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto backdrop-blur-sm">
            <Printer size={30} className="text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">QuickPrint</h1>
            <p className="text-primary-200 mt-2">Smart printing for students</p>
          </div>
          <div className="space-y-4 text-left">
            {[
              { emoji: '📄', text: 'Upload any PDF, JPG, or PNG' },
              { emoji: '🖨️', text: 'Customize copies, color & binding' },
              { emoji: '📍', text: 'Pick a nearby shop on the map' },
              { emoji: '⚡', text: 'Pay instantly, track in real time' },
            ].map(({ emoji, text }) => (
              <div key={text} className="flex items-center gap-3 text-primary-100">
                <span className="text-xl">{emoji}</span>
                <span className="text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 bg-slate-50">
        {/* Mobile brand */}
        <Link to="/" className="flex items-center gap-2 mb-8 lg:hidden">
          <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
            <Printer size={18} className="text-white" />
          </div>
          <span className="font-bold text-slate-900 text-lg">
            Quick<span className="text-primary-600">Print</span>
          </span>
        </Link>

        <div className="w-full max-w-md">
          {(title || subtitle) && (
            <div className="mb-8">
              {title    && <h2 className="text-2xl font-bold text-slate-900">{title}</h2>}
              {subtitle && <p className="text-slate-500 mt-1 text-sm">{subtitle}</p>}
            </div>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
