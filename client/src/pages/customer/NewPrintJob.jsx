import { useNavigate } from 'react-router-dom';
import { PrintJobProvider, usePrintJob } from '@context/PrintJobContext';
import { StepIndicator } from '@components/StepIndicator';
import Button from '@components/Button';
import { FileUploadZone } from '@components/FileUploadZone';
import { Input, Select } from '@components/Input';
import { formatCurrency } from '@utils/formatters';
import { calculatePrintPrice } from '@utils/priceCalculator';
import { useShops } from '@hooks/useShops';
import { useGeoLocation } from '@hooks/useGeoLocation';
import { StarRating } from '@components/StarRating';
import { ShopStatusBadge } from '@components/Badge';
import { SkeletonShopCard } from '@components/Skeleton';
import { EmptyState } from '@components/EmptyState';
import { initiatePayment } from '@services/razorpay.service';
import { useOrders } from '@hooks/useOrders';
import { useAuth } from '@hooks/useAuth';
import { useToast } from '@context/ToastContext';
import { useState } from 'react';
import {
  ArrowLeft, ArrowRight, Upload, SlidersHorizontal,
  MapPin, CreditCard, CheckCircle2, Printer, MapPinOff,
} from 'lucide-react';

const STEP_LABELS = ['Upload', 'Customise', 'Select Shop', 'Checkout'];

// ── Step 1: Upload ──────────────────────────────────────────────────────────
function StepUpload() {
  const { setFile, nextStep, file } = usePrintJob();

  function handleUploaded(result) {
    setFile(result);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Upload Your Document</h2>
        <p className="text-sm text-slate-500 mt-1">Supported formats: PDF, JPG, PNG — up to 20MB</p>
      </div>
      <FileUploadZone onUploaded={handleUploaded} onClear={() => setFile(null)} />
      <div className="flex justify-end">
        <Button
          variant="primary"
          disabled={!file}
          rightIcon={<ArrowRight size={16} />}
          onClick={nextStep}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}

// ── Step 2: Customise ───────────────────────────────────────────────────────
function StepCustomise() {
  const { config, setConfig, selectedShop, nextStep, prevStep } = usePrintJob();

  const pricing = selectedShop?.pricing ?? null;
  const { total, breakdown } = calculatePrintPrice(config, pricing);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Customise Your Print</h2>
        <p className="text-sm text-slate-500 mt-1">Set copies, colour mode, sides, and binding</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Number of pages"
          type="number"
          min={1}
          max={500}
          value={config.pages}
          onChange={(e) => setConfig({ pages: Math.max(1, parseInt(e.target.value) || 1) })}
          hint="Total pages in your document"
        />
        <Input
          label="Number of copies"
          type="number"
          min={1}
          max={100}
          value={config.copies}
          onChange={(e) => setConfig({ copies: Math.max(1, parseInt(e.target.value) || 1) })}
        />
        <Select
          label="Colour mode"
          value={config.colorMode}
          onChange={(e) => setConfig({ colorMode: e.target.value })}
        >
          <option value="bw">Black & White</option>
          <option value="color">Full Colour</option>
        </Select>
        <Select
          label="Print sides"
          value={config.sides}
          onChange={(e) => setConfig({ sides: e.target.value })}
        >
          <option value="single">Single-sided</option>
          <option value="double">Double-sided</option>
        </Select>
        <Select
          label="Binding"
          value={config.binding}
          onChange={(e) => setConfig({ binding: e.target.value })}
        >
          <option value="none">None</option>
          <option value="spiral">Spiral Binding</option>
          <option value="staple">Staple</option>
        </Select>
      </div>

      {/* Price preview */}
      {pricing ? (
        <div className="bg-primary-50 rounded-2xl p-5 space-y-3">
          <p className="font-semibold text-primary-800 text-sm">Estimated Cost</p>
          {breakdown.map((b, i) => (
            <div key={i} className="flex justify-between text-sm text-slate-600">
              <span>{b.label}</span>
              <span className={b.amount < 0 ? 'text-success-600' : ''}>{formatCurrency(b.amount)}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold text-slate-900 border-t border-primary-100 pt-2">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <p className="text-xs text-primary-600">* Pricing from {selectedShop.name}</p>
        </div>
      ) : (
        <div className="bg-slate-50 rounded-2xl p-4 text-sm text-slate-500 text-center">
          Select a shop in the next step to see the exact price.
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="secondary" leftIcon={<ArrowLeft size={16} />} onClick={prevStep}>Back</Button>
        <Button variant="primary" rightIcon={<ArrowRight size={16} />} onClick={nextStep}>Continue</Button>
      </div>
    </div>
  );
}

// ── Step 3: Select Shop ─────────────────────────────────────────────────────
function StepSelectShop() {
  const { setShop, setPrice, selectedShop, config, nextStep, prevStep } = usePrintJob();
  const { shops, loading } = useShops({ isOpen: undefined });
  const { coords, requestLocation, getDistanceLabel } = useGeoLocation();
  const [search, setSearch] = useState('');

  const filtered = shops.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.city.toLowerCase().includes(search.toLowerCase())
  );

  function selectShop(shop) {
    setShop(shop);
    if (shop.pricing) {
      const { total } = calculatePrintPrice(config, shop.pricing);
      setPrice(total);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Choose a Print Shop</h2>
        <p className="text-sm text-slate-500 mt-1">All shops are verified. Prices vary by shop.</p>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Search by shop name or city…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<MapPin size={15} />}
          containerClassName="flex-1"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={requestLocation}
          leftIcon={coords ? <CheckCircle2 size={14} /> : <MapPinOff size={14} />}
        >
          {coords ? 'Located' : 'Use My Location'}
        </Button>
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonShopCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={MapPin} title="No shops found" description="Try a different search term." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-1">
          {filtered.map((shop) => {
            const isSelected = selectedShop?.id === shop.id;
            const dist = getDistanceLabel(shop.lat, shop.lng);
            const { total } = calculatePrintPrice(config, shop.pricing);

            return (
              <button
                key={shop.id}
                onClick={() => selectShop(shop)}
                className={[
                  'card text-left transition-all duration-200 border-2',
                  isSelected
                    ? 'border-primary-500 bg-primary-50 shadow-glow'
                    : 'border-transparent hover:border-slate-200',
                ].join(' ')}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                    <Printer size={18} className="text-primary-600" />
                  </div>
                  <ShopStatusBadge isOpen={shop.isOpen} />
                </div>
                <h3 className="font-semibold text-slate-800 text-sm">{shop.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5 truncate">{shop.address}, {shop.city}</p>
                <div className="flex items-center justify-between mt-3">
                  <StarRating rating={shop.rating} size={12} showValue />
                  {dist && <span className="text-xs text-slate-400">{dist}</span>}
                </div>
                {shop.pricing && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-xs">
                    <span className="text-slate-500">B&W from ₹{shop.pricing.bwPerPage}/pg</span>
                    <span className="font-semibold text-primary-700">Est. {formatCurrency(total)}</span>
                  </div>
                )}
                {isSelected && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-primary-700 font-medium">
                    <CheckCircle2 size={13} /> Selected
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex justify-between">
        <Button variant="secondary" leftIcon={<ArrowLeft size={16} />} onClick={prevStep}>Back</Button>
        <Button variant="primary" disabled={!selectedShop} rightIcon={<ArrowRight size={16} />} onClick={nextStep}>
          Continue to Checkout
        </Button>
      </div>
    </div>
  );
}

// ── Step 4: Checkout ────────────────────────────────────────────────────────
function StepCheckout() {
  const { file, config, selectedShop, estimatedPrice, prevStep, resetJob } = usePrintJob();
  const { submitOrder } = useOrders();
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  const { total, breakdown } = calculatePrintPrice(config, selectedShop?.pricing);

  async function handlePlaceOrder() {
    setLoading(true);
    try {
      // 1. Create order document
      const order = await submitOrder({
        shopId:      selectedShop.id,
        fileUrl:     file.url,
        fileName:    file.name,
        fileSize:    file.size,
        printConfig: config,
        pricing:     selectedShop.pricing,
        totalAmount: total,
        deliveryNote: note,
      });

      // 2. Launch Razorpay
      initiatePayment({
        orderId:       order.id,
        amount:        total,
        customerName:  profile?.displayName ?? '',
        customerEmail: user?.email ?? '',
        customerPhone: profile?.phone ?? '',
        orderRef:      order.orderRef,
        onSuccess: () => {
          toast.success('Payment successful! Tracking your order now.');
          resetJob();
          navigate(`/orders/${order.id}`);
        },
        onFailure: (resp) => {
          if (!resp.error?.userCancelled) {
            toast.error(resp.error?.description || 'Payment failed. You can retry from your orders page.');
          }
          navigate(`/orders/${order.id}`);
        },
      });
    } catch (err) {
      toast.error(err.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Review & Pay</h2>
        <p className="text-sm text-slate-500 mt-1">Check your order details before paying</p>
      </div>

      {/* Order summary */}
      <div className="card space-y-4">
        <h3 className="font-semibold text-slate-800">Order Summary</h3>
        <div className="space-y-2 text-sm">
          <Row label="Document"    value={file?.name} />
          <Row label="Shop"        value={selectedShop?.name} />
          <Row label="City"        value={selectedShop?.city} />
          <Row label="Colour"      value={config.colorMode === 'color' ? 'Full Colour' : 'Black & White'} />
          <Row label="Sides"       value={config.sides === 'double' ? 'Double-sided' : 'Single-sided'} />
          <Row label="Pages"       value={`${config.pages} pages`} />
          <Row label="Copies"      value={`${config.copies} ${config.copies === 1 ? 'copy' : 'copies'}`} />
          <Row label="Binding"     value={config.binding === 'none' ? 'None' : config.binding === 'spiral' ? 'Spiral' : 'Staple'} />
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-2">
          {breakdown.map((b, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="text-slate-500">{b.label}</span>
              <span className={b.amount < 0 ? 'text-success-600 font-medium' : 'text-slate-700'}>{formatCurrency(b.amount)}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-100 pt-2">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Delivery note */}
      <div>
        <label className="label-base">Delivery note (optional)</label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Any special instructions for the shop owner…"
          rows={2}
          className="input-base resize-none"
        />
      </div>

      <div className="flex justify-between">
        <Button variant="secondary" leftIcon={<ArrowLeft size={16} />} onClick={prevStep}>Back</Button>
        <Button
          variant="primary"
          loading={loading}
          leftIcon={<CreditCard size={16} />}
          onClick={handlePlaceOrder}
        >
          Place Order & Pay {formatCurrency(total)}
        </Button>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-slate-500">{label}</span>
      <span className="text-slate-800 font-medium text-right max-w-[60%] truncate">{value}</span>
    </div>
  );
}

// ── Wizard wrapper ──────────────────────────────────────────────────────────
function PrintWizard() {
  const { currentStep } = usePrintJob();
  const steps = [<StepUpload />, <StepCustomise />, <StepSelectShop />, <StepCheckout />];

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-up">
      <div>
        <h1 className="page-title flex items-center gap-2">
          <Printer size={22} className="text-primary-600" /> New Print Job
        </h1>
        <p className="page-subtitle">Follow the steps to place your order</p>
      </div>
      <StepIndicator steps={STEP_LABELS} current={currentStep} />
      <div className="card min-h-[300px]">
        {steps[currentStep]}
      </div>
    </div>
  );
}

export default function NewPrintJob() {
  return (
    <PrintJobProvider>
      <PrintWizard />
    </PrintJobProvider>
  );
}
