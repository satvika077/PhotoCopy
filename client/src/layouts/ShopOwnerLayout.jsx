import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Printer, LayoutDashboard, ClipboardList, Store,
  BarChart2, Settings, LogOut, Menu, X,
} from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { NotificationDropdown } from '@components/NotificationDropdown';
import { ShopStatusBadge } from '@components/Badge';
import { getInitials } from '@utils/formatters';
import { useOrders } from '@hooks/useOrders';

const NAV_ITEMS = [
  { to: '/shop/dashboard',   icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/shop/orders',      icon: ClipboardList,   label: 'Live Orders'   },
  { to: '/shop/configure',   icon: Store,           label: 'Shop Settings' },
  { to: '/shop/analytics',   icon: BarChart2,       label: 'Analytics'     },
  { to: '/shop/settings',    icon: Settings,        label: 'Account'       },
];

function ActiveOrderBadge() {
  const { activeOrders } = useOrders();
  if (!activeOrders?.length) return null;
  return (
    <span className="ml-auto px-1.5 py-0.5 bg-accent-500 text-white text-[10px] font-bold rounded-full min-w-[18px] text-center">
      {activeOrders.length > 99 ? '99+' : activeOrders.length}
    </span>
  );
}

function Sidebar({ onClose }) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <aside className="h-full w-64 flex flex-col bg-slate-900 text-slate-300">
      {/* Brand */}
      <div className="flex items-center gap-3 h-16 px-5 border-b border-slate-700/50 shrink-0">
        <div className="w-8 h-8 bg-primary-500 rounded-xl flex items-center justify-center shrink-0">
          <Printer size={16} className="text-white" />
        </div>
        <div>
          <span className="font-bold text-white text-sm">QuickPrint</span>
          <span className="ml-1.5 text-xs text-slate-400">Shop</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="ml-auto p-1 rounded-lg hover:bg-slate-700 lg:hidden">
            <X size={18} className="text-slate-400" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-5 px-3 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200',
              ].join(' ')
            }
          >
            <Icon size={17} className="shrink-0" />
            <span className="flex-1 truncate">{label}</span>
            {label === 'Live Orders' && <ActiveOrderBadge />}
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      <div className="px-3 pb-4 border-t border-slate-700/50 pt-4 space-y-1 shrink-0">
        {profile && (
          <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-primary-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(profile.displayName)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{profile.displayName}</p>
              <p className="text-xs text-slate-400 truncate">Shop Owner</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-colors"
        >
          <LogOut size={17} className="shrink-0" />
          Sign out
        </button>
      </div>
    </aside>
  );
}

export function ShopOwnerLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { profile } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-full">
        <Sidebar />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-50 h-full w-64 animate-slide-in-left">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-slate-100 flex items-center gap-4 px-4 sm:px-6 shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <Menu size={20} />
          </button>

          {/* Shop status pill */}
          {profile && (
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500">
              <span>{profile.displayName}'s Shop</span>
            </div>
          )}

          <div className="flex-1" />
          <NotificationDropdown />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default ShopOwnerLayout;
