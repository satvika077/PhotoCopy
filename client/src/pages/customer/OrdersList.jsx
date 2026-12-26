import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ArrowRight, Printer } from 'lucide-react';
import { useOrders } from '@hooks/useOrders';
import { OrderStatusBadge } from '@components/Badge';
import { SkeletonTable } from '@components/Skeleton';
import { EmptyState } from '@components/EmptyState';
import { formatCurrency, formatDateTime, truncate } from '@utils/formatters';

const FILTERS = [
  { label: 'All',       value: 'all'             },
  { label: 'Active',    value: 'active'          },
  { label: 'Completed', value: 'completed'       },
  { label: 'Cancelled', value: 'cancelled'       },
];

const ACTIVE_STATUSES = ['order_placed','payment_confirmed','order_received','printing','ready_for_pickup'];

export default function OrdersList() {
  const navigate = useNavigate();
  const { orders, loading } = useOrders();
  const [filter, setFilter] = useState('all');

  const filtered = orders.filter((o) => {
    if (filter === 'active')    return ACTIVE_STATUSES.includes(o.status);
    if (filter === 'completed') return o.status === 'completed';
    if (filter === 'cancelled') return o.status === 'cancelled';
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">{orders.length} total order{orders.length !== 1 ? 's' : ''}</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-slate-100 rounded-xl p-1 w-fit">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={[
              'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
              filter === f.value
                ? 'bg-white text-slate-800 shadow-soft'
                : 'text-slate-500 hover:text-slate-700',
            ].join(' ')}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card"><SkeletonTable rows={5} cols={5} /></div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title={filter === 'all' ? 'No orders yet' : `No ${filter} orders`}
          description={filter === 'all' ? 'Place your first print order to get started.' : undefined}
          actionLabel={filter === 'all' ? 'New Print Job' : undefined}
          onAction={filter === 'all' ? () => navigate('/print/new') : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div
              key={order.id}
              onClick={() => navigate(`/orders/${order.id}`)}
              className="card-hover flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                <Printer size={18} className="text-primary-600" />
              </div>

              <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4">
                <div>
                  <p className="font-semibold text-slate-800 text-sm">#{order.orderRef}</p>
                  <p className="text-xs text-slate-500 truncate">{truncate(order.shopName, 24)}</p>
                </div>
                <div className="hidden sm:block">
                  <OrderStatusBadge status={order.status} />
                  <p className="text-xs text-slate-400 mt-0.5">{formatDateTime(order.createdAt)}</p>
                </div>
                <div className="hidden sm:block text-right">
                  <p className="font-semibold text-slate-800 text-sm">{formatCurrency(order.totalAmount)}</p>
                  <p className="text-xs text-slate-400">
                    {order.printConfig?.copies ?? 1} {order.printConfig?.colorMode === 'color' ? 'colour' : 'B&W'} cop{order.printConfig?.copies === 1 ? 'y' : 'ies'}
                  </p>
                </div>
              </div>

              {/* Mobile status */}
              <div className="sm:hidden">
                <OrderStatusBadge status={order.status} />
              </div>

              <ArrowRight size={15} className="text-slate-300 shrink-0" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
