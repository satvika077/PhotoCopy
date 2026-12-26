import { createContext, useContext, useReducer, useCallback } from 'react';

/**
 * Manages the multi-step "new print job" wizard state.
 * Steps: upload → configure → select shop → checkout
 */

const STEPS = ['upload', 'configure', 'shop', 'checkout'];

const defaultConfig = {
  copies:    1,
  colorMode: 'bw',      // 'bw' | 'color'
  sides:     'single',  // 'single' | 'double'
  binding:   'none',    // 'none' | 'spiral' | 'staple'
  pages:     1,
  notes:     '',
};

const initialState = {
  currentStep: 0,
  file: null,           // { url, path, name, size, type }
  config: defaultConfig,
  selectedShop: null,   // Full shop object with pricing
  estimatedPrice: 0,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_FILE':
      return { ...state, file: action.payload };
    case 'SET_CONFIG':
      return { ...state, config: { ...state.config, ...action.payload } };
    case 'SET_SHOP':
      return { ...state, selectedShop: action.payload };
    case 'SET_PRICE':
      return { ...state, estimatedPrice: action.payload };
    case 'NEXT_STEP':
      return { ...state, currentStep: Math.min(state.currentStep + 1, STEPS.length - 1) };
    case 'PREV_STEP':
      return { ...state, currentStep: Math.max(state.currentStep - 1, 0) };
    case 'GO_TO_STEP':
      return { ...state, currentStep: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const PrintJobContext = createContext(null);

export function PrintJobProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setFile     = (file)   => dispatch({ type: 'SET_FILE',   payload: file });
  const setConfig   = (cfg)    => dispatch({ type: 'SET_CONFIG', payload: cfg });
  const setShop     = (shop)   => dispatch({ type: 'SET_SHOP',   payload: shop });
  const setPrice    = (price)  => dispatch({ type: 'SET_PRICE',  payload: price });
  const nextStep    = ()       => dispatch({ type: 'NEXT_STEP' });
  const prevStep    = ()       => dispatch({ type: 'PREV_STEP' });
  const goToStep    = (i)      => dispatch({ type: 'GO_TO_STEP', payload: i });
  const resetJob    = ()       => dispatch({ type: 'RESET' });

  /**
   * Calculates the print cost from config + shop pricing.
   * Mirrors the server-side logic for consistency.
   */
  const calculatePrice = useCallback((config, pricing) => {
    if (!pricing) return 0;

    const { copies, colorMode, sides, binding, pages } = config;
    const pageRate = colorMode === 'color' ? pricing.colorPerPage : pricing.bwPerPage;
    let total = pageRate * pages * copies;

    // Double-sided discount on pages (same content, fewer sheets printed)
    if (sides === 'double') {
      total *= (1 - (pricing.doubleSidedDiscount || 0));
    }

    // Binding cost (per job, not per page)
    if (binding === 'spiral') total += (pricing.spiralBinding || 0);
    if (binding === 'staple') total += (pricing.stapling      || 0);

    return Math.round(total * 100) / 100;
  }, []);

  const value = {
    ...state,
    steps: STEPS,
    currentStepName: STEPS[state.currentStep],
    isFirstStep: state.currentStep === 0,
    isLastStep:  state.currentStep === STEPS.length - 1,
    setFile,
    setConfig,
    setShop,
    setPrice,
    nextStep,
    prevStep,
    goToStep,
    resetJob,
    calculatePrice,
  };

  return (
    <PrintJobContext.Provider value={value}>
      {children}
    </PrintJobContext.Provider>
  );
}

export function usePrintJob() {
  const ctx = useContext(PrintJobContext);
  if (!ctx) throw new Error('usePrintJob must be used inside <PrintJobProvider>');
  return ctx;
}

export default PrintJobContext;
