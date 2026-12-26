import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// ── Providers ─────────────────────────────────────────────────────────────
import { AuthProvider }         from '@context/AuthContext';
import { OrderProvider }        from '@context/OrderContext';
import { NotificationProvider } from '@context/NotificationContext';
import { ToastProvider }        from '@context/ToastContext';

// ── Global UI ─────────────────────────────────────────────────────────────
import { ToastContainer } from '@components/Toast';

// ── Layouts ───────────────────────────────────────────────────────────────
import { PublicLayout }     from '@layouts/PublicLayout';
import { CustomerLayout }   from '@layouts/CustomerLayout';
import { ShopOwnerLayout }  from '@layouts/ShopOwnerLayout';
import { RequireAuth }      from '@layouts/RequireAuth';

// ── Public pages ──────────────────────────────────────────────────────────
import Landing        from '@pages/public/Landing';
import Login          from '@pages/public/Login';
import Register       from '@pages/public/Register';
import ForgotPassword from '@pages/public/ForgotPassword';
import NotFound       from '@pages/public/NotFound';

// ── Customer pages ────────────────────────────────────────────────────────
import CustomerDashboard from '@pages/customer/Dashboard';
import NewPrintJob       from '@pages/customer/NewPrintJob';
import ShopDiscovery     from '@pages/customer/ShopDiscovery';
import OrdersList        from '@pages/customer/OrdersList';
import OrderTracking     from '@pages/customer/OrderTracking';
import CustomerSettings  from '@pages/customer/Settings';

// ── Shop owner pages ──────────────────────────────────────────────────────
import ShopDashboard    from '@pages/shop/ShopDashboard';
import OrderTerminal    from '@pages/shop/OrderTerminal';
import ShopConfigurator from '@pages/shop/ShopConfigurator';
import ShopAnalytics    from '@pages/shop/ShopAnalytics';
import ShopSettings     from '@pages/shop/ShopSettings';

// Opt in to React Router v7 behaviour early to silence the console warnings.
const ROUTER_FUTURE = {
  v7_startTransition:   true,
  v7_relativeSplatPath: true,
};

export default function App() {
  return (
    <BrowserRouter future={ROUTER_FUTURE}>
      <ToastProvider>
        <AuthProvider>
          <OrderProvider>
            <NotificationProvider>

              {/* Global toast stack rendered once here */}
              <ToastContainer />

              <Routes>
                {/* ── Public routes ─────────────────────────────────── */}
                <Route
                  path="/"
                  element={
                    <PublicLayout>
                      <Landing />
                    </PublicLayout>
                  }
                />

                {/* Auth pages use their own AuthLayout internally */}
                <Route path="/login"           element={<Login />} />
                <Route path="/register"        element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                {/* Public shop discovery — accessible without login */}
                <Route
                  path="/shops"
                  element={
                    <PublicLayout>
                      <ShopDiscovery />
                    </PublicLayout>
                  }
                />

                {/* ── Customer routes ───────────────────────────────── */}
                <Route
                  path="/dashboard"
                  element={
                    <RequireAuth role="customer">
                      <CustomerLayout>
                        <CustomerDashboard />
                      </CustomerLayout>
                    </RequireAuth>
                  }
                />

                <Route
                  path="/print/new"
                  element={
                    <RequireAuth role="customer">
                      <CustomerLayout>
                        <NewPrintJob />
                      </CustomerLayout>
                    </RequireAuth>
                  }
                />

                {/* Authenticated shop discovery (inside customer layout) */}
                <Route
                  path="/find-shops"
                  element={
                    <RequireAuth role="customer">
                      <CustomerLayout>
                        <ShopDiscovery />
                      </CustomerLayout>
                    </RequireAuth>
                  }
                />

                <Route
                  path="/orders"
                  element={
                    <RequireAuth role="customer">
                      <CustomerLayout>
                        <OrdersList />
                      </CustomerLayout>
                    </RequireAuth>
                  }
                />

                <Route
                  path="/orders/:orderId"
                  element={
                    <RequireAuth role="customer">
                      <CustomerLayout>
                        <OrderTracking />
                      </CustomerLayout>
                    </RequireAuth>
                  }
                />

                <Route
                  path="/settings"
                  element={
                    <RequireAuth role="customer">
                      <CustomerLayout>
                        <CustomerSettings />
                      </CustomerLayout>
                    </RequireAuth>
                  }
                />

                {/* ── Shop owner routes ─────────────────────────────── */}
                <Route
                  path="/shop/dashboard"
                  element={
                    <RequireAuth role="shop_owner">
                      <ShopOwnerLayout>
                        <ShopDashboard />
                      </ShopOwnerLayout>
                    </RequireAuth>
                  }
                />

                <Route
                  path="/shop/orders"
                  element={
                    <RequireAuth role="shop_owner">
                      <ShopOwnerLayout>
                        <OrderTerminal />
                      </ShopOwnerLayout>
                    </RequireAuth>
                  }
                />

                <Route
                  path="/shop/configure"
                  element={
                    <RequireAuth role="shop_owner">
                      <ShopOwnerLayout>
                        <ShopConfigurator />
                      </ShopOwnerLayout>
                    </RequireAuth>
                  }
                />

                <Route
                  path="/shop/analytics"
                  element={
                    <RequireAuth role="shop_owner">
                      <ShopOwnerLayout>
                        <ShopAnalytics />
                      </ShopOwnerLayout>
                    </RequireAuth>
                  }
                />

                <Route
                  path="/shop/settings"
                  element={
                    <RequireAuth role="shop_owner">
                      <ShopOwnerLayout>
                        <ShopSettings />
                      </ShopOwnerLayout>
                    </RequireAuth>
                  }
                />

                {/* ── Convenience redirects ─────────────────────────── */}
                {/* Redirect bare /shop to dashboard */}
                <Route path="/shop" element={<Navigate to="/shop/dashboard" replace />} />

                {/* ── 404 ──────────────────────────────────────────── */}
                <Route path="*" element={<NotFound />} />
              </Routes>

            </NotificationProvider>
          </OrderProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
