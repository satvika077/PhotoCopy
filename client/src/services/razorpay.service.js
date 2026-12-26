import { apiPost } from './api.service';

/**
 * Dynamically loads the Razorpay checkout script.
 * @returns {Promise<boolean>} true if loaded successfully
 */
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload  = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Initiates a Razorpay checkout flow.
 *
 * @param {object} params
 * @param {string} params.orderId       - QuickPrint order ID
 * @param {number} params.amount        - Amount in INR (not paise)
 * @param {string} params.customerName
 * @param {string} params.customerEmail
 * @param {string} params.customerPhone
 * @param {string} params.orderRef      - Human-readable order reference
 * @param {(result: object) => void} params.onSuccess
 * @param {(error: object) => void}  params.onFailure
 */
export async function initiatePayment({
  orderId,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  orderRef,
  onSuccess,
  onFailure,
}) {
  const loaded = await loadRazorpayScript();
  if (!loaded) {
    onFailure({ error: { description: 'Failed to load payment gateway. Check your internet connection.' } });
    return;
  }

  // Call backend to create a Razorpay order
  let razorpayOrderId, currency;
  try {
    const res = await apiPost('/payments/create-order', { orderId });
    razorpayOrderId = res.data.razorpayOrderId;
    currency        = res.data.currency;
  } catch (err) {
    onFailure({ error: { description: err.message || 'Could not create payment order.' } });
    return;
  }

  const options = {
    key:         import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount:      Math.round(amount * 100), // paise
    currency:    currency || 'INR',
    name:        'QuickPrint',
    description: `Order #${orderRef}`,
    order_id:    razorpayOrderId,
    prefill: {
      name:    customerName  || '',
      email:   customerEmail || '',
      contact: customerPhone || '',
    },
    theme:  { color: '#2563eb' },
    modal:  { backdropclose: false, escape: false },

    handler: async (response) => {
      // Verify on backend
      try {
        await apiPost('/payments/verify', {
          orderId,
          razorpayOrderId:  response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        });
        onSuccess(response);
      } catch (err) {
        onFailure({ error: { description: err.message || 'Payment verification failed.' } });
      }
    },

    modal: {
      ondismiss: () => {
        onFailure({ error: { description: 'Payment window closed by user.', userCancelled: true } });
      },
    },
  };

  const rzp = new window.Razorpay(options);

  rzp.on('payment.failed', async (response) => {
    try {
      await apiPost('/payments/failure', {
        orderId,
        errorCode:        response.error.code,
        errorDescription: response.error.description,
      });
    } catch {
      // Swallow notification error
    }
    onFailure(response);
  });

  rzp.open();
}
