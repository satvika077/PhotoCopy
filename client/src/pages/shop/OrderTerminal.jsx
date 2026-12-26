import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Printer, CheckCircle2, Clock, Package,
  AlertCircle, ArrowRight, Filter, Search,
  RefreshCw, ChevronDown, ChevronUp,
} from 'lucide-react';
import { useOrders } from '@hooks/useOrders';
import { OrderStatusBadge } from '@components/Badge';
import { SkeletonTable } from '@components/Skeleton';
import { EmptyState } from '@components/EmptyState';
import { ConfirmDialog } from '@components/ConfirmDialog';
import { Input } from '@components/Input';
import Button from '@components/Button';
import { formatCurrency, formatDateTime, truncate } from '@utils/formatters';
import { useToast } from '@context/ToastContext';

// Status transition map: current → allowed next statuses
const TRANSITIONS = {
  order_placed:       ['order_received', 'cancelled'],
  payment_confirmed:  ['order_received', 'cancelled'],
  order_received:     ['printing'],
  printing:           ['ready_for_pickup'],
  ready_for_pickup:   ['completed'],
  completed:          [],
  cancelled:          [],
};

const STATUS_ACTIONS = {
  order_received:   { label: 'Accept Order',      variant: 'primary',  icon: CheckCircle2 },
  printing:         { label: 'Start Printing',    variant: 'accent',   icon: Printer      },
  ready_for_pickup: { label: 'Mark Ready',        variant: 'success',  icon: Package      },
  completed:        { label: 'Mark Complete',     variant: 'success',  icon: CheckCircle2 },
  cancelled:        { label: 'Cancel Order',      variant: 'danger',   icon: AlertCircle  },
};

const ALL_STATUSES = [
  'all', 'order_placed', 'payment_confirmed', 'order_received',
  'printing', 'ready_for_pickup', 'completed', 'cancelled',
];

const STATUS_LABELS = {
  all:               'All',
  order_placed:      'Placed',
  payment_confirmed: 'Paid',
  order_received:    'Received',
  printing:          'Printing',
  ready_for_pickup:  'Ready',
  completed:         'Done',
  cancelled:         'Cancelled',
};

function OrderRow({ order, onAction }) {
  const [expanded, setExpanded] = useState(false);
  const nextStatuses = TRANSITIONS[order.status] ?? [];

  return (
    <>
      <tr
        className="hover:bg-slate-50 transition-colors cursor-pointer"
        onClick={() => setExpanded((p) => !p)}
      >
        <td className="px-4 py-3.5 whitespace-nowrap">
          <div className="flex items-center gap-2">
            {expanded ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
            <span className="font-mono font-semibold text-sm text-slate-800">#{order.orderRef}</span>
          </div>
        </td>
        <td className="px-4 py-3.5">
          <p className="text-sm font-medium text-slate-800 truncate max-w-[140px]">{order.customerName || '—'}</p>
          <p className="text-xs text-slate-400 truncate max-w-[140px]">{order.customerEmail}</p>
        </td>
        <td className="px-4 py-3.5 whitespace-nowrap">
          <div className="text-xs text-slate-600 space-y-0.5">
            <p>{order.printConfig?.pages}pg × {order.printConfig?.copies}cp</p>
            <p className="text-slate-400">{order.printConfig?.colorMode === 'color' ? 'Colour' : 'B&W'} · {order.printConfig?.sides === 'double' ? 'Double' : 'Single'}</p>
          </div>
        </td>
        <td className="px-4 py-3.5 whitespace-nowrap">
          <OrderStatusBadge status={order.status} />
        </td>
        <td className="px-4 py-3.5 whitespace-nowrap">
          <p className="font-semibold text-sm text-slate-800">{formatCurrency(order.totalAmount)}</p>
        </td>
        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-400">
          {formatDateTime(order.createdAt)}
        </td>
        <td className="px-4 py-3.5 whitespace-nowrap">
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            {nextStatuses.map((status) => {
              const action = STATUS_ACTIONS[status];
              if (!action) return null;
              const Icon = action.icon;
              return (
                <button
                  key={status}
                  onClick={() => onAction(order, status)}
                  className={[
                    'flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                    status === 'cancelled'
                      ? 'text-danger-600 hover:bg-danger-50'
                      : status === 'completed' || status === 'ready_for_pickup'
                      ? 'text-success-700 bg-success-50 hover:bg-success-100'
                      : 'text-primary-700 bg-primary-50 hover:bg-primary-100',
                  ].join(' ')}
                  title={action.label}
                >
                  <Icon size={12} />
                  {action.label}
                </button>
              );
            })}
          </div>
        </td>
      </tr>

      {/* Expanded details row */}
      {expanded && (
        <tr className="bg-slate-50">
          <td colSpan={7} className="px-6 py-4">
            <div className="grid sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-400 mb-1">File</p>
                <a
                  href={order.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-600 hover:underline truncate block max-w-xs"
                >
                  {order.fileName}
                </a>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Binding</p>
                <p className="text-slate-700 capitalize">{order.printConfig?.binding === 'none' ? 'None' : order.printConfig?.binding}</p>
              </div>
              {order.deliveryNote && (
                <div>
                  <p className="text-xs text-slate-400 mb-1">Customer Note</p>
                  <p className="text-slate-700">{order.deliveryNote}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-slate-400 mb-1">Payment</p>
                <p className={order.paymentStatus === 'paid' ? 'text-success-600 font-medium' : 'text-amber-600'}>
                  {order.paymentStatus === 'paid' ? '✅ Paid' : '⏳ ' + order.paymentStatus}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Payment ID</p>
                <p className="text-slate-600 font-mono text-xs">{order.paymentId || '—'}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function OrderTerminal() {
  const { orders, loading, updateOrderStatus } = useOrders();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch]             = useState('');
  const [confirm, setConfirm]           = useState(null); // { order, nextStatus }
  const [updating, setUpdating]         = useState(false);

  const filtered = useMemo(() => {
    let list = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.orderRef?.toLowerCase().includes(q) ||
          o.customerName?.toLowerCase().includes(q) ||
          o.customerEmail?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, statusFilter, search]);

  function handleAction(order, nextStatus) {
    setConfirm({ order, nextStatus });
  }

  async function confirmAction() {
    if (!confirm) return;
    setUpdating(true);
    try {
      await updateOrderStatus(confirm.order.id, confirm.nextStatus);
      toast.success(`Order #${confirm.order.orderRef} → ${STATUS_LABELS[confirm.nextStatus]}`);
    } catch (err) {
      toast.error(err.message || 'Status update failed');
    } finally {
      setUpdating(false);
      setConfirm(null);
    }
  }

  // Counts for tabs
  const counts = useMemo(() => {
    const c = {};
    ALL_STATUSES.forEach((s) => {
      c[s] = s === 'all' ? orders.length : orders.filter((o) => o.status === s).length;
    });
    return c;
  }, [orders]);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Live Order Terminal</h1>
          <p className="page-subtitle">
            {orders.length} total · {orders.filter((o) => !['completed','cancelled'].includes(o.status)).length} active — real-time updates
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-xs text-success-600 font-medium bg-success-50 px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
            Live
          </span>
        </div>
      </div>

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Search by order ref, customer name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
          containerClassName="flex-1"
        />
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 flex-wrap">
        {ALL_STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={[
              'px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 flex items-center gap-1.5',
              statusFilter === s
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
            ].join(' ')}
          >
            {STATUS_LABELS[s]}
            {counts[s] > 0 && (
              <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${statusFilter === s ? 'bg-white/20' : 'bg-slate-200 text-slate-700'}`}>
                {counts[s]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="card"><SkeletonTable rows={6} cols={7} /></div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Package} title="No orders" description="Orders matching this filter will appear here in real time." />
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Order Ref', 'Customer', 'Print Config', 'Status', 'Amount', 'Placed At', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((order) => (
                  <OrderRow key={order.id} order={order} onAction={handleAction} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirm dialog */}
      <ConfirmDialog
        isOpen={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={confirmAction}
        loading={updating}
        title="Update Order Status"
        message={
          confirm
            ? `Change order #${confirm.order.orderRef} status to "${STATUS_LABELS[confirm.nextStatus]}"?`
            : ''
        }
        confirmLabel={confirm ? STATUS_ACTIONS[confirm.nextStatus]?.label : 'Confirm'}
        variant={confirm?.nextStatus === 'cancelled' ? 'danger' : 'primary'}
      />
    </div>
  );
}
