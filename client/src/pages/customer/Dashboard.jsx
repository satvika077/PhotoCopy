import { useNavigate } from 'react-router-dom';
import {
  Upload, Package, CheckCircle2, CreditCard,
  ArrowRight, Clock, MapPin, Printer,
} from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { useOrders } from '@hooks/useOrders';
import Button from '@components/Button';
import { OrderStatusBadge } from '@components/Badge';
import { SkeletonStat, SkeletonCard } from '@components/Skeleton';
import { EmptyState } from '@components/EmptyState';
import { formatCurrency, formatRelativeTime, truncate } from '@utils/formatters';

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { orders, activeOrders, loading } = useOrders();

  const totalSpent      = profile?.totalSpent ?? 0;
  const completedOrders = orders.filter((o) => o.status === 'completed');

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">
            Good {getGreeting()}, {profile?.displayName?.split(' ')[0] ?? 'there'} 👋
          </h1>
          <p className="page-subtitle">Here's what's happening with your print jobs</p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Upload size={16} />}
          rightIcon={<ArrowRight size={15} />}
          onClick={() => navigate('/print/new')}
        >
          New Print Job
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonStat key={i} />)
        ) : (
          <>
            <StatCard icon={Package}      label="Active Orders"     value={activeOrders.length}     color="bg-primary-500"  />
            <StatCard icon={CheckCircle2} label="Completed"         value={completedOrders.length}  color="bg-success-600"  />
            <StatCard icon={CreditCard}   label="Total Spent"       value={formatCurrency(totalSpent)} color="bg-accent-500" />
            <StatCard icon={Printer}      label="Total Orders"      value={profile?.totalOrders ?? 0}  color="bg-violet-500" />
          </>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { icon: Upload, label: 'Start New Print',   desc: 'Upload & customise',    to: '/print/new',  color: 'bg-primary-600' },
          { icon: MapPin, label: 'Browse Shops',       desc: 'Find nearby shops',     to: '/shops',      color: 'bg-emerald-600' },
          { icon: Clock,  label: 'Track Orders',       desc: 'View live status',      to: '/orders',     color: 'bg-accent-500'  },
        ].map(({ icon: Icon, label, desc, to, color }) => (
          <button
            key={to}
            onClick={() => navigate(to)}
            className="card-hover flex items-center gap-4 text-left"
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
              <Icon size={20} className="text-white" />
            </div>
            <div>
              <p className="font-semibold text-slate-800 text-sm">{label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
            </div>
            <ArrowRight size={15} className="text-slate-300 ml-auto" />
          </button>
        ))}
      </div>

      {/* Recent orders */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-heading">Recent Orders</h2>
          {orders.length > 0 && (
            <button
              onClick={() => navigate('/orders')}
              className="text-sm text-primary-600 hover:text-primary-800 font-medium flex items-center gap-1"
            >
              View all <ArrowRight size={13} />
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="Start your first print job and it'll appear here."
            actionLabel="Start Printing"
            onAction={() => navigate('/print/new')}
          />
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 5).map((order) => (
              <div
                key={order.id}
                onClick={() => navigate(`/orders/${order.id}`)}
                className="card-hover flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                  <Printer size={18} className="text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-slate-800 text-sm">#{order.orderRef}</span>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    {truncate(order.shopName, 30)} · {formatRelativeTime(order.createdAt)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-semibold text-slate-800 text-sm">{formatCurrency(order.totalAmount)}</p>
                  <p className="text-xs text-slate-400">
                    {order.printConfig?.copies ?? 1} {order.printConfig?.copies === 1 ? 'copy' : 'copies'}
                  </p>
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

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
