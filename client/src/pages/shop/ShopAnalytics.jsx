import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { TrendingUp, ShoppingBag, Star, Users, RefreshCw } from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { useAnalytics } from '@hooks/useAnalytics';
import { SkeletonStat } from '@components/Skeleton';
import Button from '@components/Button';
import { formatCurrency } from '@utils/formatters';

function StatCard({ icon: Icon, label, value, iconBg }) {
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
      </div>
    </div>
  );
}

export default function ShopAnalytics() {
  const { profile } = useAuth();
  const { data, loading, refetch } = useAnalytics(profile?.shopId);

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Revenue and order trends for your shop</p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<RefreshCw size={14} className={loading ? 'animate-spin' : ''} />}
          onClick={refetch}
        >
          Refresh
        </Button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />)
        ) : (
          <>
            <StatCard icon={TrendingUp}  label="Total Revenue"   value={formatCurrency(data?.totalRevenue ?? 0)}  iconBg="bg-primary-600" />
            <StatCard icon={ShoppingBag} label="Total Orders"    value={data?.totalOrders ?? 0}                   iconBg="bg-accent-500"  />
            <StatCard icon={Star}        label="Average Rating"  value={data?.shopRating ? `${data.shopRating}★` : 'N/A'} iconBg="bg-amber-500" />
            <StatCard icon={Users}       label="Total Reviews"   value={data?.totalReviews ?? 0}                  iconBg="bg-violet-500"  />
          </>
        )}
      </div>

      {/* 30-day revenue chart */}
      <div className="card">
        <h2 className="section-heading mb-6">Revenue — Last 30 Days</h2>
        {loading ? (
          <div className="h-48 skeleton rounded-xl" />
        ) : data?.last30Days?.length ? (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data.last30Days} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="rev30" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                formatter={(v) => [formatCurrency(v), 'Revenue']}
                labelFormatter={(l) => `Date: ${l}`}
                contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: 12 }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2} fill="url(#rev30)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-center text-sm text-slate-400 py-10">No revenue data yet</p>
        )}
      </div>

      {/* Orders per day + print breakdown */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-heading mb-6">Orders — Last 30 Days</h2>
          {loading ? (
            <div className="h-40 skeleton rounded-xl" />
          ) : data?.last30Days?.length ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.last30Days} margin={{ top: 4, right: 8, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v) => v.slice(5)} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="orders" fill="#f97316" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-center text-sm text-slate-400 py-8">No data yet</p>
          )}
        </div>

        <div className="card">
          <h2 className="section-heading mb-6">Print Type Breakdown</h2>
          {loading ? (
            <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-12 rounded-xl" />)}</div>
          ) : data?.printTypeBreakdown ? (
            <div className="space-y-5 py-4">
              {[
                { label: 'B&W Prints',    value: data.printTypeBreakdown.bw,          color: 'bg-slate-700', textColor: 'text-slate-700' },
                { label: 'Colour Prints', value: data.printTypeBreakdown.color,        color: 'bg-primary-600', textColor: 'text-primary-700' },
                { label: 'With Binding',  value: data.printTypeBreakdown.withBinding,  color: 'bg-accent-500',  textColor: 'text-accent-700' },
              ].map(({ label, value, color, textColor }) => {
                const total = (data.totalOrders || 1);
                const pct = Math.round((value / total) * 100);
                return (
                  <div key={label} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-600">{label}</span>
                      <span className={`font-semibold ${textColor}`}>{value} jobs ({pct}%)</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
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
    </div>
  );
}
