import { useState, useEffect } from 'react';
import { listenToOrder } from '@services/firestore.service';

export const ORDER_STAGES = [
  { key: 'order_placed',      label: 'Order Placed',       icon: 'ClipboardList' },
  { key: 'payment_confirmed', label: 'Payment Confirmed',  icon: 'CreditCard'    },
  { key: 'order_received',    label: 'Order Received',     icon: 'PackageCheck'  },
  { key: 'printing',          label: 'Printing',           icon: 'Printer'       },
  { key: 'ready_for_pickup',  label: 'Ready for Pickup',   icon: 'Bell'          },
  { key: 'completed',         label: 'Completed',          icon: 'CheckCircle2'  },
];

/**
 * Real-time order tracker using Firestore onSnapshot.
 * Returns the live order document, current stage index, and stage metadata.
 */
export function useOrderTracking(orderId) {
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!orderId) return;

    setLoading(true);

    const unsubscribe = listenToOrder(orderId, (orderData) => {
      if (!orderData) {
        setError('Order not found.');
      } else {
        setOrder(orderData);
        setError(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [orderId]);

  const currentStageIndex = order
    ? ORDER_STAGES.findIndex((s) => s.key === order.status)
    : -1;

  const isCancelled = order?.status === 'cancelled';

  /**
   * Returns status for each stage: 'complete' | 'active' | 'pending'
   */
  function getStageStatus(stageIndex) {
    if (isCancelled) return 'cancelled';
    if (stageIndex < currentStageIndex)  return 'complete';
    if (stageIndex === currentStageIndex) return 'active';
    return 'pending';
  }

  /**
   * Finds the timestamp for a given stage key from the order's statusHistory.
   */
  function getStageTimestamp(stageKey) {
    if (!order?.statusHistory) return null;
    const entry = order.statusHistory.find((h) => h.status === stageKey);
    return entry ? entry.timestamp : null;
  }

  return {
    order,
    loading,
    error,
    stages: ORDER_STAGES,
    currentStageIndex,
    isCancelled,
    getStageStatus,
    getStageTimestamp,
  };
}

export default useOrderTracking;
