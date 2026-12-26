/**
 * Status badge for orders, shops, and general labeling.
 */

const ORDER_STATUS_MAP = {
  order_placed:       { label: 'Order Placed',       class: 'badge-blue'   },
  payment_confirmed:  { label: 'Payment Confirmed',  class: 'badge-blue'   },
  order_received:     { label: 'Order Received',     class: 'badge-orange' },
  printing:           { label: 'Printing',           class: 'badge-orange' },
  ready_for_pickup:   { label: 'Ready for Pickup',   class: 'badge-green'  },
  completed:          { label: 'Completed',          class: 'badge-green'  },
  cancelled:          { label: 'Cancelled',          class: 'badge-red'    },
  pending:            { label: 'Pending',            class: 'badge-slate'  },
  paid:               { label: 'Paid',               class: 'badge-green'  },
  failed:             { label: 'Payment Failed',     class: 'badge-red'    },
};

export function OrderStatusBadge({ status }) {
  const meta = ORDER_STATUS_MAP[status] ?? { label: status, class: 'badge-slate' };
  return <span className={meta.class}>{meta.label}</span>;
}

export function ShopStatusBadge({ isOpen }) {
  return isOpen
    ? <span className="badge-green">● Open</span>
    : <span className="badge-red">● Closed</span>;
}

/**
 * Generic badge — pass `variant` and `children`.
 */
export function Badge({ variant = 'slate', children, className = '' }) {
  const variants = {
    blue:    'badge-blue',
    green:   'badge-green',
    orange:  'badge-orange',
    red:     'badge-red',
    slate:   'badge-slate',
  };
  return (
    <span className={`${variants[variant] ?? 'badge-slate'} ${className}`}>
      {children}
    </span>
  );
}

export default Badge;
