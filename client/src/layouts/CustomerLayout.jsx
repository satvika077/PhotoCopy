import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Printer, LayoutDashboard, Upload, MapPin, Package,
  Settings, LogOut, Menu, X, ChevronRight,
} from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { NotificationDropdown } from '@components/NotificationDropdown';
import { getInitials } from '@utils/formatters';

const NAV_ITEMS = [
  { to: '/dashboard',           icon: LayoutDashboard, label: 'Dashboard'     },
  { to: '/print/new',           icon: Upload,          label: 'New Print Job' },
  { to: '/find-shops',          icon: MapPin,          label: 'Find Shops'    },
  { to: '/orders',              icon: Package,         label: 'My Orders'     },
  { to: '/settings',            icon: Settings,        label: 'Settings'      },
];

function Sidebar({ collapsed, onClose }) {
  const { profile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <aside
      className={[
        'h-full flex flex-col bg-white border-r border-slate-100',
        collapsed ? 'w-16' : 'w-64',
        'transition-all duration-300 shrink-0',
      ].join(' ')}
    >
      {/* Brand */}
      <div className="flex items-center gap-3 h-16 px-4 border-b border-slate-100 shrink-0">
        <div className="w-8 h-8 bg-primary-600 rounded-xl flex items-center justify-center shrink-0">
          <Printer size={16} className="text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-slate-900 text-base truncate">
            Quick<span className="text-primary-600">Print</span>
          </span>
        )}
        {onClose && (
          <button onClick={onClose} className="ml-auto p-1 rounded-lg hover:bg-slate-100 lg:hidden">
            <X size={18} className="text-slate-500" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              [
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-800',
              ].join(' ')
            }
          >
            <Icon size={18} className="shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="px-2 pb-4 border-t border-slate-100 pt-3 space-y-1 shrink-0">
        {!collapsed && profile && (
          <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-primary-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {getInitials(profile.displayName)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{profile.displayName}</p>
              <p className="text-xs text-slate-400 truncate">{profile.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-danger-50 hover:text-danger-700 transition-colors"
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && 'Sign out'}
        </button>
      </div>
    </aside>
  );
}

export function CustomerLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-full">
        <Sidebar collapsed={false} />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-50 h-full w-64 animate-slide-in-left">
            <Sidebar collapsed={false} onClose={() => setSidebarOpen(false)} />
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

          {/* Breadcrumb placeholder */}
          <div className="flex-1" />

          <NotificationDropdown />

          <Link
            to="/print/new"
            className="hidden sm:flex items-center gap-1.5 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-xl transition-colors shadow-sm"
          >
            <Upload size={15} />
            New Print
          </Link>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default CustomerLayout;
