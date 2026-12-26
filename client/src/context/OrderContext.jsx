import { createContext, useContext, useReducer, useCallback, useEffect, useRef } from 'react';
import { useAuthContext } from './AuthContext';
import {
  listenToCustomerOrders,
  listenToShopOrders,
} from '@services/firestore.service';
import { apiPost, apiPatch } from '@services/api.service';

// ── State Shape ───────────────────────────────────────────────────────────────
const initialState = {
  orders:       [],      // list of orders (customer or shop depending on role)
  activeOrder:  null,    // order currently being built (draft before submission)
  loading:      true,
  error:        null,
};

// ── Reducer ───────────────────────────────────────────────────────────────────
function orderReducer(state, action) {
  switch (action.type) {
    case 'SET_ORDERS':
      return { ...state, orders: action.payload, loading: false, error: null };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_ACTIVE_ORDER':
      return { ...state, activeOrder: action.payload };
    case 'UPDATE_ACTIVE_ORDER':
      return { ...state, activeOrder: { ...(state.activeOrder || {}), ...action.payload } };
    case 'CLEAR_ACTIVE_ORDER':
      return { ...state, activeOrder: null };
    default:
      return state;
  }
}

// ── Context ───────────────────────────────────────────────────────────────────
const OrderContext = createContext(null);

export function OrderProvider({ children }) {
  const [state, dispatch] = useReducer(orderReducer, initialState);
  const { user, profile, isCustomer, isShopOwner, shopId } = useAuthContext();
  const unsubscribeRef = useRef(null);

  // Subscribe to real-time orders based on role
  useEffect(() => {
    // Clean up any previous listener
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    if (!user || !profile) {
      dispatch({ type: 'SET_ORDERS', payload: [] });
      return;
    }

    dispatch({ type: 'SET_LOADING', payload: true });

    if (isCustomer) {
      unsubscribeRef.current = listenToCustomerOrders(user.uid, (orders) => {
        dispatch({ type: 'SET_ORDERS', payload: orders });
      });
    } else if (isShopOwner && shopId) {
      unsubscribeRef.current = listenToShopOrders(shopId, (orders) => {
        dispatch({ type: 'SET_ORDERS', payload: orders });
      });
    } else {
      dispatch({ type: 'SET_ORDERS', payload: [] });
    }

    return () => {
      if (unsubscribeRef.current) unsubscribeRef.current();
    };
  }, [user?.uid, profile?.role, shopId]);

  /**
   * Submits a completed order draft to the backend.
   * @param {object} orderData - Full order payload
   * @returns {object} Created order
   */
  const submitOrder = useCallback(async (orderData) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const res = await apiPost('/orders', orderData);
      dispatch({ type: 'CLEAR_ACTIVE_ORDER' });
      return res.data;
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
      throw err;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  /**
   * Shop owner updates an order's status.
   */
  const updateOrderStatus = useCallback(async (orderId, status, note = '') => {
    try {
      await apiPatch(`/orders/${orderId}/status`, { status, note });
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: err.message });
      throw err;
    }
  }, []);

  /** Sets/updates the in-progress order draft (used by the multi-step flow). */
  const setActiveOrder      = (data) => dispatch({ type: 'SET_ACTIVE_ORDER',    payload: data });
  const updateActiveOrder   = (data) => dispatch({ type: 'UPDATE_ACTIVE_ORDER', payload: data });
  const clearActiveOrder    = ()     => dispatch({ type: 'CLEAR_ACTIVE_ORDER' });

  /** Derived helpers */
  const getActiveOrders = () =>
    state.orders.filter((o) => !['completed', 'cancelled'].includes(o.status));

  const getCompletedOrders = () =>
    state.orders.filter((o) => o.status === 'completed');

  const getOrderById = (id) =>
    state.orders.find((o) => o.id === id) ?? null;

  const value = {
    orders:          state.orders,
    activeOrder:     state.activeOrder,
    loading:         state.loading,
    error:           state.error,
    activeOrders:    getActiveOrders(),
    completedOrders: getCompletedOrders(),
    getOrderById,
    submitOrder,
    updateOrderStatus,
    setActiveOrder,
    updateActiveOrder,
    clearActiveOrder,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrderContext() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrderContext must be used inside <OrderProvider>');
  return ctx;
}

export default OrderContext;
