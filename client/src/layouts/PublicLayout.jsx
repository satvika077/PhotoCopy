import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Printer, Menu, X, ChevronDown, LogIn, UserPlus } from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { useClickOutside } from '@hooks/useClickOutside';
import Button from '@components/Button';

function Navbar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);

  useClickOutside(userMenuRef, () => setUserMenuOpen(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const dashboardHref = profile?.role === 'shop_owner' ? '/shop/dashboard' : '/dashboard';

  const navLinks = [
    { to: '/#how-it-works', label: 'How It Works' },
    { to: '/#for-students', label: 'For Students' },
    { to: '/#for-shops',    label: 'For Shops'    },
  ];

  return (
    <header
      className={[
        'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-soft border-b border-slate-100'
          : 'bg-transparent',
      ].join(' ')}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center shadow-sm">
              <Printer size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">
              Quick<span className="text-primary-600">Print</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.to}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-primary-600 rounded-xl hover:bg-primary-50 transition-colors"
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-2">
            {user && profile ? (
              <div ref={userMenuRef} className="relative">
                <button
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-600 text-white text-sm font-semibold flex items-center justify-center">
                    {profile.displayName?.[0]?.toUpperCase() ?? 'U'}
                  </div>
                  <span className="text-sm font-medium text-slate-700 max-w-[120px] truncate">
                    {profile.displayName}
                  </span>
                  <ChevronDown size={15} className="text-slate-400" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-strong border border-slate-100 py-2 animate-fade-up z-50">
                    <Link
                      to={dashboardHref}
                      onClick={() => setUserMenuOpen(false)}
                      className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-primary-600 transition-colors"
                    >
                      Dashboard
                    </Link>
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-danger-600 hover:bg-danger-50 transition-colors"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')} leftIcon={<LogIn size={15} />}>
                  Sign in
                </Button>
                <Button variant="primary" size="sm" onClick={() => navigate('/register')} leftIcon={<UserPlus size={15} />}>
                  Get Started
                </Button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle mobile menu"
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 shadow-medium animate-fade-up">
          <nav className="px-4 py-3 space-y-1">
            {navLinks.map((l) => (
              <a
                key={l.label}
                href={l.to}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-3 text-sm font-medium text-slate-700 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
              >
                {l.label}
              </a>
            ))}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              {user && profile ? (
                <>
                  <Link
                    to={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="block px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-xl"
                  >
                    Dashboard
                  </Link>
                  <button
                    onClick={() => { handleLogout(); setMobileOpen(false); }}
                    className="w-full text-left px-4 py-3 text-sm font-medium text-danger-600 hover:bg-danger-50 rounded-xl"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Button variant="secondary" size="sm" fullWidth onClick={() => { navigate('/login'); setMobileOpen(false); }}>
                    Sign in
                  </Button>
                  <Button variant="primary" size="sm" fullWidth onClick={() => { navigate('/register'); setMobileOpen(false); }}>
                    Get Started
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-primary-600 rounded-xl flex items-center justify-center">
                <Printer size={18} className="text-white" />
              </div>
              <span className="text-lg font-bold text-white">QuickPrint</span>
            </div>
            <p className="text-sm leading-relaxed">
              Smart online printing and Xerox booking platform built for students and shop owners.
            </p>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register" className="hover:text-white transition-colors">Start Printing</Link></li>
              <li><a href="/#how-it-works" className="hover:text-white transition-colors">How It Works</a></li>
              <li><Link to="/shops" className="hover:text-white transition-colors">Find Shops</Link></li>
            </ul>
          </div>

          {/* For Shops */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">For Shop Owners</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/register?role=shop_owner" className="hover:text-white transition-colors">Register Your Shop</Link></li>
              <li><a href="/#for-shops" className="hover:text-white transition-colors">Features</a></li>
              <li><Link to="/shop/dashboard" className="hover:text-white transition-colors">Owner Dashboard</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Legal & Support</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms"   className="hover:text-white transition-colors">Terms of Service</Link></li>
              <li><a href="mailto:support@quickprint.app" className="hover:text-white transition-colors">Contact Support</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} QuickPrint. All rights reserved.</p>
          <p>Built with ❤️ for college students across India</p>
        </div>
      </div>
    </footer>
  );
}

export function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}

export default PublicLayout;
