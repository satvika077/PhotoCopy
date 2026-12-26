import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ClipboardList, CreditCard, PackageCheck,
  Printer, Bell, CheckCircle2, XCircle, Download,
  MapPin, Phone, Copy,
} from 'lucide-react';
import { useOrderTracking, ORDER_STAGES } from '@hooks/useOrderTracking';
import { OrderStatusBadge } from '@components/Badge';
import { Skeleton, SkeletonText } from '@components/Skeleton';
import Button from '@components/Button';
import { formatCurrency, formatDateTime, formatDate } from '@utils/formatters';
import { useToast } from '@context/ToastContext';

// Map stage key → Lucide icon component
const STAGE_ICONS = {
  order_placed:       ClipboardList,
  payment_confirmed:  CreditCard,
  order_received:     PackageCheck,
  printing:           Printer,
  ready_for_pickup:   Bell,
  completed:          CheckCircle2,
};

function StageRow({ stage, status, timestamp }) {
  const Icon = STAGE_ICONS[stage.key] ?? CheckCircle2;
  const isComplete = status === 'complete';
  const isActive   = status === 'active';

  return (
    <div className={`flex items-start gap-4 ${isActive ? 'animate-fade-up' : ''}`}>
      {/* Icon */}
      <div
        className={[
          'w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300',
          isComplete ? 'bg-success-500 text-white'          : '',
          isActive   ? 'bg-primary-600 text-white shadow-glow' : '',
          status === 'pending'    ? 'bg-slate-100 text-slate-400'  : '',
          status === 'cancelled'  ? 'bg-danger-100 text-danger-400' : '',
        ].join(' ')}
      >
        <Icon size={18} />
      </div>

      {/* Content */}
      <div className="flex-1 pb-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <p className={[
            'font-semibold text-sm',
            isComplete ? 'text-success-700' : '',
            isActive   ? 'text-primary-700' : '',
            status === 'pending'   ? 'text-slate-400' : '',
            status === 'cancelled' ? 'text-danger-500' : '',
          ].join(' ')}>
            {stage.label}
            {isActive && <span className="ml-2 inline-block w-2 h-2 rounded-full bg-primary-400 animate-pulse" />}
          </p>
          {timestamp && (
            <span className="text-xs text-slate-400">{formatDateTime(timestamp)}</span>
          )}
        </div>
      </div>
    </div>
  );
}

// Digital pickup pass
function PickupPass({ order }) {
  const { toast } = useToast();

  function copyRef() {
    navigator.clipboard.writeText(order.orderRef).then(() => {
      toast.success('Order reference copied!');
    });
  }

  return (
    <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-6 text-white space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-primary-200 text-xs font-medium uppercase tracking-wider">Digital Pickup Pass</p>
          <p className="text-2xl font-black mt-1 tracking-wider">#{order.orderRef}</p>
        </div>
        {/* QR placeholder */}
        <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center">
          <div className="grid grid-cols-3 gap-0.5">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className={`w-3.5 h-3.5 rounded-sm ${Math.random() > 0.5 ? 'bg-slate-900' : 'bg-white border border-slate-200'}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-primary-500 pt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-primary-300 text-xs">Shop</p>
          <p className="font-medium">{order.shopName}</p>
        </div>
        <div>
          <p className="text-primary-300 text-xs">Amount Paid</p>
          <p className="font-medium">{formatCurrency(order.totalAmount)}</p>
        </div>
        <div>
          <p className="text-primary-300 text-xs">Pages</p>
          <p className="font-medium">{order.printConfig?.pages} × {order.printConfig?.copies} {order.printConfig?.copies === 1 ? 'copy' : 'copies'}</p>
        </div>
        <div>
          <p className="text-primary-300 text-xs">Type</p>
          <p className="font-medium capitalize">{order.printConfig?.colorMode === 'color' ? 'Full Colour' : 'B&W'}</p>
        </div>
      </div>
      <button
        onClick={copyRef}
        className="flex items-center gap-2 text-xs text-primary-200 hover:text-white transition-colors"
      >
        <Copy size={13} /> Copy reference number
      </button>
    </div>
  );
}

export default function OrderTracking() {
  const { orderId } = useParams();
  const navigate    = useNavigate();
  const {
    order, loading, error,
    stages, currentStageIndex, isCancelled,
    getStageStatus, getStageTimestamp,
  } = useOrderTracking(orderId);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48 rounded-xl" />
        <div className="card space-y-4">
          <Skeleton className="h-32 rounded-2xl" />
          <SkeletonText lines={4} />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 space-y-4">
        <XCircle size={40} className="text-danger-400 mx-auto" />
        <p className="font-semibold text-slate-700">{error || 'Order not found'}</p>
        <Button variant="secondary" onClick={() => navigate('/orders')}>Back to Orders</Button>
      </div>
    );
  }

  const isReadyOrComplete = ['ready_for_pickup','completed'].includes(order.status);

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      {/* Back */}
      <button
        onClick={() => navigate('/orders')}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 font-medium"
      >
        <ArrowLeft size={15} /> Back to orders
      </button>

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Order #{order.orderRef}</h1>
          <p className="page-subtitle">{order.shopName} · {formatDate(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Pickup pass — show when ready or completed */}
      {isReadyOrComplete && <PickupPass order={order} />}

      {/* Live tracker */}
      <div className="card">
        <h2 className="section-heading mb-6">Live Order Status</h2>
        <div className="relative">
          {/* Vertical connector line */}
          <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-slate-100" />
          <div className="space-y-0">
            {isCancelled ? (
              <div className="flex items-center gap-4 py-4">
                <div className="w-10 h-10 rounded-full bg-danger-100 flex items-center justify-center shrink-0 z-10">
                  <XCircle size={18} className="text-danger-500" />
                </div>
                <div>
                  <p className="font-semibold text-danger-600">Order Cancelled</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {order.statusHistory?.find(h => h.status === 'cancelled')?.note || 'Cancelled'}
                  </p>
                </div>
              </div>
            ) : (
              stages.map((stage, i) => (
                <StageRow
                  key={stage.key}
                  stage={stage}
                  status={getStageStatus(i)}
                  timestamp={getStageTimestamp(stage.key)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Order details */}
      <div className="card space-y-4">
        <h2 className="section-heading">Order Details</h2>
        <div className="grid grid-cols-2 gap-y-3 text-sm">
          {[
            ['Document',   order.fileName],
            ['Colour',     order.printConfig?.colorMode === 'color' ? 'Full Colour' : 'B&W'],
            ['Sides',      order.printConfig?.sides === 'double' ? 'Double-sided' : 'Single-sided'],
            ['Pages',      `${order.printConfig?.pages} pages`],
            ['Copies',     `${order.printConfig?.copies} ${order.printConfig?.copies === 1 ? 'copy' : 'copies'}`],
            ['Binding',    order.printConfig?.binding === 'none' ? 'None' : order.printConfig?.binding === 'spiral' ? 'Spiral' : 'Staple'],
            ['Payment',    order.paymentStatus === 'paid' ? '✅ Paid' : order.paymentStatus === 'failed' ? '❌ Failed' : '⏳ Pending'],
            ['Total',      formatCurrency(order.totalAmount)],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-slate-400 text-xs">{label}</p>
              <p className="font-medium text-slate-800 mt-0.5 truncate">{value}</p>
            </div>
          ))}
        </div>
        {order.deliveryNote && (
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-sm text-amber-700">
            <span className="font-medium">Your note: </span>{order.deliveryNote}
          </div>
        )}
      </div>

      {/* Shop info */}
      <div className="card space-y-3">
        <h2 className="section-heading">Shop Information</h2>
        <p className="font-semibold text-slate-800">{order.shopName}</p>
        <div className="flex gap-3">
          <Button variant="secondary" size="sm" leftIcon={<MapPin size={14} />} onClick={() => navigate('/shops')}>
            View on Map
          </Button>
        </div>
      </div>
    </div>
  );
}
