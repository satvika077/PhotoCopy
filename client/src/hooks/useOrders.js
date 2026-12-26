import { useOrderContext } from '@context/OrderContext';

/**
 * Convenience hook for order data + actions.
 * Components use this instead of importing the context directly.
 */
export function useOrders() {
  return useOrderContext();
}

export default useOrders;
