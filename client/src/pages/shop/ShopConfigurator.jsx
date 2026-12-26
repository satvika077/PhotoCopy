import { useState, useEffect } from 'react';
import {
  Store, Clock, DollarSign, ToggleLeft, ToggleRight,
  Save, MapPin, Phone, Mail, Info,
} from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { useShopDetail } from '@hooks/useShops';
import { useToast } from '@context/ToastContext';
import { apiPut, apiPatch } from '@services/api.service';
import Button from '@components/Button';
import { Input, Textarea } from '@components/Input';
import { SkeletonCard } from '@components/Skeleton';
import { ShopStatusBadge } from '@components/Badge';

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
const DAY_LABELS = { monday:'Mon', tuesday:'Tue', wednesday:'Wed', thursday:'Thu', friday:'Fri', saturday:'Sat', sunday:'Sun' };

// ── Shop Info Section ────────────────────────────────────────────────────────
function ShopInfoForm({ shop, shopId, onSaved }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name:        shop?.name        ?? '',
    description: shop?.description ?? '',
    address:     shop?.address     ?? '',
    city:        shop?.city        ?? '',
    pincode:     shop?.pincode     ?? '',
    phone:       shop?.phone       ?? '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (shop) setForm({
      name: shop.name, description: shop.description,
      address: shop.address, city: shop.city,
      pincode: shop.pincode, phone: shop.phone,
    });
  }, [shop?.id]);

  function set(field, value) {
    setForm((p) => ({ ...p, [field]: value }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      await apiPut(`/shops/${shopId}`, form);
      toast.success('Shop details updated!');
      if (onSaved) onSaved();
    } catch (err) {
      toast.error(err.message || 'Failed to update shop');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="card space-y-5">
      <div className="flex items-center gap-2 mb-2">
        <Store size={18} className="text-primary-600" />
        <h2 className="section-heading">Shop Information</h2>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input label="Shop name" value={form.name} onChange={(e) => set('name', e.target.value)} required leftIcon={<Store size={15} />} containerClassName="sm:col-span-2" />
        <Input label="City"      value={form.city} onChange={(e) => set('city', e.target.value)} leftIcon={<MapPin size={15} />} />
        <Input label="Pincode"   value={form.pincode} onChange={(e) => set('pincode', e.target.value)} />
        <Input label="Phone"     value={form.phone} onChange={(e) => set('phone', e.target.value)} leftIcon={<Phone size={15} />} type="tel" containerClassName="sm:col-span-2" />
        <Textarea label="Address" value={form.address} onChange={(e) => set('address', e.target.value)} rows={2} containerClassName="sm:col-span-2" />
        <Textarea label="Description" value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} containerClassName="sm:col-span-2" placeholder="Tell customers about your shop, specialties, equipment…" />
      </div>

      <Button type="submit" loading={loading} leftIcon={<Save size={15} />}>Save Shop Info</Button>
    </form>
  );
}

// ── Operating Hours Section ──────────────────────────────────────────────────
function OperatingHoursForm({ shop, shopId, onSaved }) {
  const { toast } = useToast();
  const defaultHours = DAYS.reduce((acc, d) => ({
    ...acc,
    [d]: { open: '09:00', close: '18:00', closed: d === 'sunday' },
  }), {});

  const [hours, setHours]   = useState(shop?.operatingHours ?? defaultHours);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (shop?.operatingHours) setHours(shop.operatingHours);
  }, [shop?.id]);

  function setDay(day, field, value) {
    setHours((p) => ({ ...p, [day]: { ...p[day], [field]: value } }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await apiPut(`/shops/${shopId}`, { operatingHours: hours });
      toast.success('Operating hours saved!');
      if (onSaved) onSaved();
    } catch (err) {
      toast.error(err.message || 'Failed to save hours');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="card space-y-5">
      <div className="flex items-center gap-2 mb-2">
        <Clock size={18} className="text-primary-600" />
        <h2 className="section-heading">Operating Hours</h2>
      </div>

      <div className="space-y-3">
        {DAYS.map((day) => {
          const h = hours[day] ?? { open: '09:00', close: '18:00', closed: false };
          return (
            <div key={day} className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-medium text-slate-700 w-10 capitalize">{DAY_LABELS[day]}</span>

              {/* Closed toggle */}
              <button
                type="button"
                onClick={() => setDay(day, 'closed', !h.closed)}
                className={`w-10 h-5 rounded-full transition-all duration-200 relative ${h.closed ? 'bg-slate-200' : 'bg-primary-500'}`}
                aria-label={`Toggle ${day} ${h.closed ? 'open' : 'closed'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${h.closed ? 'left-0.5' : 'left-5'}`} />
              </button>
              <span className={`text-xs font-medium w-12 ${h.closed ? 'text-danger-500' : 'text-success-600'}`}>
                {h.closed ? 'Closed' : 'Open'}
              </span>

              {!h.closed && (
                <>
                  <input
                    type="time"
                    value={h.open}
                    onChange={(e) => setDay(day, 'open', e.target.value)}
                    className="input-base w-32 py-1.5 text-sm"
                  />
                  <span className="text-slate-400 text-sm">–</span>
                  <input
                    type="time"
                    value={h.close}
                    onChange={(e) => setDay(day, 'close', e.target.value)}
                    className="input-base w-32 py-1.5 text-sm"
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      <Button type="submit" loading={loading} leftIcon={<Save size={15} />}>Save Hours</Button>
    </form>
  );
}

// ── Pricing Matrix Section ───────────────────────────────────────────────────
function PricingForm({ shop, shopId, pricing, onSaved }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    bwPerPage:           pricing?.bwPerPage           ?? 1.0,
    colorPerPage:        pricing?.colorPerPage        ?? 5.0,
    spiralBinding:       pricing?.spiralBinding       ?? 30.0,
    stapling:            pricing?.stapling            ?? 5.0,
    doubleSidedDiscount: pricing?.doubleSidedDiscount ?? 0.1,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  useEffect(() => {
    if (pricing) setForm({
      bwPerPage: pricing.bwPerPage,
      colorPerPage: pricing.colorPerPage,
      spiralBinding: pricing.spiralBinding,
      stapling: pricing.stapling,
      doubleSidedDiscount: pricing.doubleSidedDiscount,
    });
  }, [pricing]);

  function set(field, value) {
    const num = parseFloat(value);
    setForm((p) => ({ ...p, [field]: isNaN(num) ? '' : num }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }));
  }

  function validate() {
    const e = {};
    if (form.bwPerPage < 0.1)          e.bwPerPage = 'Min ₹0.10';
    if (form.colorPerPage < 0.1)       e.colorPerPage = 'Min ₹0.10';
    if (form.spiralBinding < 0)        e.spiralBinding = 'Cannot be negative';
    if (form.stapling < 0)             e.stapling = 'Cannot be negative';
    if (form.doubleSidedDiscount < 0 || form.doubleSidedDiscount > 0.5)
      e.doubleSidedDiscount = 'Must be between 0 and 0.5 (0–50%)';
    return e;
  }

  async function handleSave(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      await apiPut(`/shops/${shopId}/pricing`, form);
      toast.success('Pricing updated!');
      if (onSaved) onSaved();
    } catch (err) {
      toast.error(err.message || 'Failed to update pricing');
    } finally {
      setLoading(false);
    }
  }

  // Live price preview
  const sampleTotal =
    form.bwPerPage * 10 * (1 - form.doubleSidedDiscount) + form.spiralBinding;

  return (
    <form onSubmit={handleSave} className="card space-y-5">
      <div className="flex items-center gap-2 mb-2">
        <DollarSign size={18} className="text-primary-600" />
        <h2 className="section-heading">Pricing Matrix</h2>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="B&W per page (₹)"
          type="number" step="0.25" min="0.1"
          value={form.bwPerPage}
          onChange={(e) => set('bwPerPage', e.target.value)}
          error={errors.bwPerPage}
        />
        <Input
          label="Colour per page (₹)"
          type="number" step="0.25" min="0.1"
          value={form.colorPerPage}
          onChange={(e) => set('colorPerPage', e.target.value)}
          error={errors.colorPerPage}
        />
        <Input
          label="Spiral binding (₹ per job)"
          type="number" step="1" min="0"
          value={form.spiralBinding}
          onChange={(e) => set('spiralBinding', e.target.value)}
          error={errors.spiralBinding}
        />
        <Input
          label="Stapling (₹ per job)"
          type="number" step="1" min="0"
          value={form.stapling}
          onChange={(e) => set('stapling', e.target.value)}
          error={errors.stapling}
        />
        <Input
          label="Double-sided discount (0–0.5)"
          type="number" step="0.05" min="0" max="0.5"
          value={form.doubleSidedDiscount}
          onChange={(e) => set('doubleSidedDiscount', e.target.value)}
          error={errors.doubleSidedDiscount}
          hint={`= ${(form.doubleSidedDiscount * 100).toFixed(0)}% off for double-sided jobs`}
        />
      </div>

      {/* Live preview */}
      <div className="bg-primary-50 rounded-xl p-4 text-sm space-y-1">
        <p className="font-semibold text-primary-800 flex items-center gap-1.5"><Info size={13} /> Sample price preview</p>
        <p className="text-slate-600">10 pages × 1 copy, B&W, double-sided, spiral bound:</p>
        <p className="text-lg font-bold text-primary-700">
          ₹{isNaN(sampleTotal) ? '—' : sampleTotal.toFixed(2)}
        </p>
      </div>

      <Button type="submit" loading={loading} leftIcon={<Save size={15} />}>Save Pricing</Button>
    </form>
  );
}

// ── Shop Status Toggle ───────────────────────────────────────────────────────
function ShopStatusToggle({ shop, shopId, onToggled }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  async function toggle() {
    setLoading(true);
    try {
      await apiPatch(`/shops/${shopId}/toggle`, {});
      toast.success(`Shop is now ${shop?.isOpen ? 'closed' : 'open'}`);
      if (onToggled) onToggled();
    } catch (err) {
      toast.error(err.message || 'Toggle failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${shop?.isOpen ? 'bg-success-100' : 'bg-slate-100'}`}>
          {shop?.isOpen ? <ToggleRight size={20} className="text-success-600" /> : <ToggleLeft size={20} className="text-slate-400" />}
        </div>
        <div>
          <p className="font-semibold text-slate-800">Shop Status</p>
          <p className="text-xs text-slate-500">Customers can only order when your shop is open</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ShopStatusBadge isOpen={shop?.isOpen} />
        <Button
          variant={shop?.isOpen ? 'danger' : 'success'}
          size="sm"
          loading={loading}
          onClick={toggle}
        >
          {shop?.isOpen ? 'Close Shop' : 'Open Shop'}
        </Button>
      </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function ShopConfigurator() {
  const { profile } = useAuth();
  const shopId = profile?.shopId;
  const { shop, pricing, loading, error } = useShopDetail(shopId);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center py-12 text-danger-600">
          <p className="font-semibold">Failed to load shop: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
      <div>
        <h1 className="page-title">Shop Settings</h1>
        <p className="page-subtitle">Configure your shop details, hours, and pricing</p>
      </div>

      <ShopStatusToggle shop={shop} shopId={shopId} />
      <ShopInfoForm     shop={shop} shopId={shopId} />
      <OperatingHoursForm shop={shop} shopId={shopId} />
      <PricingForm      shop={shop} shopId={shopId} pricing={pricing} />
    </div>
  );
}
