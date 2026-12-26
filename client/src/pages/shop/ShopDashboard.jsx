import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, ShoppingBag, Star, Users,
  ArrowRight, ToggleLeft, ToggleRight, RefreshCw,
  Printer, Clock, CheckCircle2,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts';
import { useAuth } from '@hooks/useAuth';
import { useOrders } from '@hooks/useOrders';
import { useAnalytics } from '@hooks/useAnalytics';
import { OrderStatusBadge } from '@components/Badge';
import { SkeletonStat, SkeletonCard } from '@components/Skeleton';
import { EmptyState } from '@components/EmptyState';
import Button from '@components/Button';
import { formatCurrency, formatRelativeTime, truncate } from '@utils/formatters';
import { apiPatch } from '@services/api.service';
import { useToast } from '@context/ToastContext';
import { useState } from 'react';

function StatCard({ icon: Icon, label, value, sub, iconBg, trend }) {
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
      {trend && (
        <span className="text-xs font-semibold text-success-600 bg-success-50 px-2 py-1 rounded-lg self-start">
          {trend}
        </span>
      )}
    </div>
  );
}

const ACTIVE_STATUSES = ['order_placed', 'payment_confirmed', 'order_received', 'printing', 'ready_for_pickup'];

export default function ShopDashboard() {
  const navigate = useNavigate();
  const { profile, refreshProfile } = useAuth();
  const { orders, activeOrders, loading: ordersLoading } = useOrders();
  const { data: analytics, loading: analyticsLoading, refetch } = useAnalytics(profile?.shopId);
  const { toast } = useToast();
  const [toggling, setToggling] = useState(false);

  const shopId = profile?.shopId;

  const todayRevenue = analytics?.today?.revenue ?? 0;
  const todayOrders  = analytics?.today?.orders  ?? 0;
  const totalRevenue = analytics?.totalRevenue   ?? 0;
  const shopRating   = analytics?.shopRating     ?? 0;

  async function toggleShopOpen() {
    if (!shopId) return;
    setToggling(true);
    try {
      await apiPatch(`/shops/${shopId}/toggle`, {});
      await refetch();
      await refreshProfile();
      toast.success('Shop status updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update shop status');
    } finally {
      setToggling(false);
    }
  }

  const recentActive = orders
    .filter((o) => ACTIVE_STATUSES.includes(o.status))
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Shop Dashboard</h1>
          <p className="page-subtitle">
            {profile?.displayName}'s Print Shop · Real-time overview
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RefreshCw size={14} className={analyticsLoading ? 'animate-spin' : ''} />}
            onClick={refetch}
          >
            Refresh
          </Button>
          <button
            onClick={toggleShopOpen}
            disabled={toggling || !shopId}
            className={[
              'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 border-2',
              toggling ? 'opacity-50 cursor-wait' : '',
              'border-transparent bg-slate-100 text-slate-600 hover:bg-slate-200',
            ].join(' ')}
          >
            {toggling ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : (
              <ToggleRight size={18} className="text-slate-500" />
            )}
            Toggle Open/Closed
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {analyticsLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />)
        ) : (
          <>
            <StatCard icon={TrendingUp}   label="Today's Revenue"  value={formatCurrency(todayRevenue)}  iconBg="bg-primary-600"  />
            <StatCard icon={ShoppingBag}  label="Today's Orders"   value={todayOrders}                   iconBg="bg-accent-500"   />
            <StatCard icon={Clock}        label="Active Orders"     value={activeOrders.length}           iconBg="bg-violet-500"   />
            <StatCard icon={Star}         label="Shop Rating"       value={shopRating ? `${shopRating}★` : 'N/A'}  iconBg="bg-amber-500" />
          </>
        )}
      </div>

      {/* Revenue chart */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="section-heading">Revenue — Last 7 Days</h2>
          <span className="text-sm text-slate-500">Total: {formatCurrency(totalRevenue)}</span>
        </div>
        {analyticsLoading ? (
          <div className="h-48 skeleton rounded-xl" />
        ) : analytics?.last7Days?.length ? (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={analytics.last7Days} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip
                formatter={(v) => [formatCurrency(v), 'Revenue']}
                contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: 12 }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fill="url(#revenueGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-center text-sm text-slate-400 py-10">No revenue data yet</p>
        )}
      </div>

      {/* Orders chart + print type breakdown side by side */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Orders per day */}
        <div className="card">
          <h2 className="section-heading mb-6">Orders — Last 7 Days</h2>
          {analyticsLoading ? (
            <div className="h-40 skeleton rounded-xl" />
          ) : analytics?.last7Days?.length ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={analytics.last7Days} margin={{ top: 4, right: 8, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="orders" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-sm text-slate-400 py-8">No order data yet</p>
          )}
        </div>

        {/* Print type breakdown */}
        <div className="card">
          <h2 className="section-heading mb-6">Print Type Breakdown</h2>
          {analyticsLoading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
          ) : analytics?.printTypeBreakdown ? (
            <div className="space-y-4">
              {[
                { label: 'B&W Prints',      value: analytics.printTypeBreakdown.bw,          color: 'bg-slate-700' },
                { label: 'Colour Prints',   value: analytics.printTypeBreakdown.color,        color: 'bg-primary-600' },
                { label: 'With Binding',    value: analytics.printTypeBreakdown.withBinding,  color: 'bg-accent-500' },
              ].map(({ label, value, color }) => {
                const total = analytics.totalOrders || 1;
                const pct = Math.round((value / total) * 100);
                return (
                  <div key={label} className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">{label}</span>
                      <span className="font-semibold text-slate-800">{value} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-sm text-slate-400 py-8">No data yet</p>
          )}
        </div>
      </div>

      {/* Active orders quick view */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-heading">Active Orders</h2>
          <button
            onClick={() => navigate('/shop/orders')}
            className="text-sm text-primary-600 hover:text-primary-800 font-medium flex items-center gap-1"
          >
            View all <ArrowRight size={13} />
          </button>
        </div>

        {ordersLoading ? (
          <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : recentActive.length === 0 ? (
          <EmptyState icon={Printer} title="No active orders" description="New orders will appear here in real time." />
        ) : (
          <div className="space-y-3">
            {recentActive.map((order) => (
              <div
                key={order.id}
                onClick={() => navigate('/shop/orders')}
                className="card-hover flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-accent-50 flex items-center justify-center shrink-0">
                  <Printer size={18} className="text-accent-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-800 text-sm">#{order.orderRef}</span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {order.customerName || 'Customer'} · {formatRelativeTime(order.createdAt)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold text-slate-800 text-sm">{formatCurrency(order.totalAmount)}</p>
                  <p className="text-xs text-slate-400">{order.printConfig?.pages}pg · {order.printConfig?.copies}cp</p>
                </div>
                <ArrowRight size={15} className="text-slate-300 shrink-0" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
