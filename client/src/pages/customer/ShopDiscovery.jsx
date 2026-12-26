import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import {
  MapPin, List, Search, Clock, Phone, ArrowRight, X,
  Printer, Navigation, ShieldCheck, ExternalLink,
  Loader2, AlertTriangle, CheckCircle2,
} from 'lucide-react';
import { useShops } from '@hooks/useShops';
import { useGeoLocation } from '@hooks/useGeoLocation';
import { useDebounce } from '@hooks/useDebounce';
import { StarRating } from '@components/StarRating';
import { ShopStatusBadge } from '@components/Badge';
import { SkeletonShopCard } from '@components/Skeleton';
import { EmptyState } from '@components/EmptyState';
import Button from '@components/Button';
import { Input } from '@components/Input';
import { formatCurrency } from '@utils/formatters';

// ── Leaflet icon fix for Vite ─────────────────────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const makeIcon = (color) => new L.Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40">
      <path fill="${color}" stroke="white" stroke-width="2"
        d="M14 0C6.27 0 0 6.27 0 14c0 9.33 14 26 14 26s14-16.67 14-26C28 6.27 21.73 0 14 0z"/>
      <circle cx="14" cy="14" r="6" fill="white"/>
    </svg>`
  )}`,
  iconSize:   [28, 40],
  iconAnchor: [14, 40],
  popupAnchor:[0, -38],
});

const ICON_QP    = makeIcon('#2563eb'); // QuickPrint shop — blue
const ICON_OSM   = makeIcon('#64748b'); // OSM-only shop — grey
const ICON_USER  = new L.Icon({
  iconUrl: `data:image/svg+xml;base64,${btoa(
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" fill="#2563eb" stroke="white" stroke-width="2.5"/>
      <circle cx="12" cy="12" r="4" fill="white"/>
    </svg>`
  )}`,
  iconSize:   [24, 24],
  iconAnchor: [12, 12],
});

// ── Recenter map when user coords arrive ──────────────────────────────────────
function MapRecenter({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.setView([coords.lat, coords.lng], 13, { animate: true });
  }, [coords, map]);
  return null;
}

// ── Haversine distance (km) ───────────────────────────────────────────────────
function haversine(lat1, lng1, lat2, lng2) {
  if (lat2 == null || lng2 == null) return null;
  const R = 6371, toR = (d) => (d * Math.PI) / 180;
  const dLat = toR(lat2 - lat1), dLng = toR(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toR(lat1)) * Math.cos(toR(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function distLabel(km) {
  if (km == null) return null;
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

// ── Overpass API — nearby print/copy/stationery shops ────────────────────────
const OVERPASS_CACHE = { data: null, coords: null };

async function fetchOverpassShops(lat, lng, radiusM = 5000) {
  // Return cached result if same location (±0.001 deg ≈ 100 m)
  if (
    OVERPASS_CACHE.data &&
    OVERPASS_CACHE.coords &&
    Math.abs(OVERPASS_CACHE.coords.lat - lat) < 0.001 &&
    Math.abs(OVERPASS_CACHE.coords.lng - lng) < 0.001
  ) {
    return OVERPASS_CACHE.data;
  }

  const query = `
    [out:json][timeout:15];
    (
      node["shop"="copyshop"](around:${radiusM},${lat},${lng});
      node["shop"="stationery"](around:${radiusM},${lat},${lng});
      node["shop"="printer"](around:${radiusM},${lat},${lng});
      node["amenity"="copyshop"](around:${radiusM},${lat},${lng});
    );
    out body;
  `.trim();

  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
  const res  = await fetch(url);
  if (!res.ok) throw new Error(`Overpass returned ${res.status}`);
  const json = await res.json();

  const shops = (json.elements || []).map((el) => ({
    id:      `osm_${el.id}`,
    osmId:   el.id,
    name:    el.tags?.name || 'Unnamed shop',
    lat:     el.lat,
    lng:     el.lon,
    address: [el.tags?.['addr:street'], el.tags?.['addr:city']]
               .filter(Boolean).join(', ') || 'Address not listed',
    phone:   el.tags?.phone || el.tags?.['contact:phone'] || null,
    website: el.tags?.website || el.tags?.['contact:website'] || null,
    type:    el.tags?.shop || el.tags?.amenity || 'copyshop',
  }));

  OVERPASS_CACHE.data   = shops;
  OVERPASS_CACHE.coords = { lat, lng };
  return shops;
}

// ── Sub-components ────────────────────────────────────────────────────────────

function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
      <ShieldCheck size={11} /> Verified
    </span>
  );
}

function ShopCard({ shop, onSelect, selected, distKm }) {
  return (
    <button
      onClick={() => onSelect(shop)}
      className={[
        'card text-left transition-all duration-200 border-2 w-full',
        selected ? 'border-primary-500 bg-primary-50' : 'border-transparent hover:border-primary-200',
      ].join(' ')}
    >
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
          <Printer size={18} className="text-primary-600" />
        </div>
        <div className="flex-1 min-w-0">
          {/* Name row */}
          <div className="flex items-start justify-between gap-1 flex-wrap">
            <h3 className="font-semibold text-slate-800 text-sm truncate max-w-[150px]">{shop.name}</h3>
            <div className="flex items-center gap-1 shrink-0">
              {shop.verified && <VerifiedBadge />}
              <ShopStatusBadge isOpen={shop.isOpen} />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{shop.address}{shop.city ? `, ${shop.city}` : ''}</p>
          <div className="flex items-center justify-between mt-2 gap-1 flex-wrap">
            <StarRating rating={shop.rating || 0} size={12} showValue />
            <div className="flex items-center gap-2">
              {distKm != null && (
                <span className="text-xs text-primary-600 font-medium flex items-center gap-0.5">
                  <Navigation size={10} /> {distLabel(distKm)}
                </span>
              )}
              {shop.pricing && (
                <span className="text-xs text-slate-400">₹{shop.pricing.bwPerPage}/pg</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}

function OsmShopCard({ shop, distKm }) {
  const mapsUrl = `https://www.openstreetmap.org/?mlat=${shop.lat}&mlon=${shop.lng}#map=17/${shop.lat}/${shop.lng}`;
  const dirUrl  = `https://www.openstreetmap.org/directions?to=${shop.lat},${shop.lng}`;

  return (
    <div className="card border border-slate-100 space-y-2">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
          <Printer size={16} className="text-slate-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-700 text-sm truncate">{shop.name}</p>
          <p className="text-xs text-slate-400 truncate">{shop.address}</p>
        </div>
        {distKm != null && (
          <span className="text-xs text-slate-500 font-medium shrink-0 flex items-center gap-0.5">
            <Navigation size={10} /> {distLabel(distKm)}
          </span>
        )}
      </div>
      <div className="flex gap-2 pt-1">
        <a
          href={dirUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 font-medium"
        >
          <Navigation size={12} /> Directions
        </a>
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
        >
          <ExternalLink size={12} /> View on map
        </a>
        {shop.phone && (
          <a
            href={`tel:${shop.phone}`}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
          >
            <Phone size={12} /> {shop.phone}
          </a>
        )}
      </div>
    </div>
  );
}

function ShopDetailModal({ shop, distKm, onClose, onOrder }) {
  if (!shop) return null;
  const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-strong overflow-y-auto max-h-[90vh] animate-fade-up">
        <div className="sticky top-0 bg-white px-5 py-4 border-b border-slate-100 flex items-center gap-3 z-10">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-slate-900 truncate">{shop.name}</h2>
              {shop.verified && <VerifiedBadge />}
            </div>
            {distKm != null && (
              <p className="text-xs text-primary-600 font-medium mt-0.5 flex items-center gap-1">
                <Navigation size={11} /> {distLabel(distKm)} away
              </p>
            )}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 shrink-0">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="flex items-center justify-between">
            <StarRating rating={shop.rating || 0} showValue />
            <ShopStatusBadge isOpen={shop.isOpen} />
          </div>

          <div className="space-y-1.5 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <MapPin size={14} className="text-slate-400 shrink-0" />
              {shop.address}{shop.city ? `, ${shop.city}` : ''}{shop.pincode ? ` — ${shop.pincode}` : ''}
            </p>
            {shop.phone && (
              <p className="flex items-center gap-2">
                <Phone size={14} className="text-slate-400 shrink-0" />
                <a href={`tel:${shop.phone}`} className="hover:text-primary-600">{shop.phone}</a>
              </p>
            )}
          </div>

          {shop.pricing && (
            <div className="bg-slate-50 rounded-2xl p-4">
              <p className="font-semibold text-slate-800 text-sm mb-3">Pricing</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                {[
                  ['B&W per page',    `₹${shop.pricing.bwPerPage}`],
                  ['Colour per page', `₹${shop.pricing.colorPerPage}`],
                  ['Spiral binding',  `₹${shop.pricing.spiralBinding}`],
                  ['Stapling',        `₹${shop.pricing.stapling}`],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-slate-500">{label}</span>
                    <span className="font-medium text-slate-800">{val}</span>
                  </div>
                ))}
                {shop.pricing.doubleSidedDiscount > 0 && (
                  <div className="col-span-2 flex justify-between">
                    <span className="text-slate-500">Double-sided discount</span>
                    <span className="font-medium text-emerald-600">
                      {(shop.pricing.doubleSidedDiscount * 100).toFixed(0)}% off
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {shop.operatingHours && (
            <div>
              <p className="font-semibold text-slate-800 text-sm mb-3 flex items-center gap-1.5">
                <Clock size={14} /> Operating Hours
              </p>
              <div className="space-y-1.5">
                {days.map((day) => {
                  const h = shop.operatingHours[day];
                  return (
                    <div key={day} className="flex justify-between text-xs">
                      <span className="text-slate-500 capitalize w-24">{day}</span>
                      <span className={h?.closed ? 'text-red-500' : 'text-slate-700'}>
                        {h?.closed ? 'Closed' : `${h?.open} – ${h?.close}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <Button
            fullWidth
            variant={shop.isOpen ? 'primary' : 'secondary'}
            disabled={!shop.isOpen}
            rightIcon={<ArrowRight size={16} />}
            onClick={() => onOrder(shop)}
          >
            {shop.isOpen ? 'Order from this Shop' : 'Shop is Currently Closed'}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ShopDiscovery() {
  const navigate = useNavigate();

  const [view, setView]           = useState('list');
  const [search, setSearch]       = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [selected, setSelected]   = useState(null);

  // Overpass (OSM) nearby shops
  const [osmShops, setOsmShops]       = useState([]);
  const [osmLoading, setOsmLoading]   = useState(false);
  const [osmError, setOsmError]       = useState(null);
  const [osmFetched, setOsmFetched]   = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const {
    coords, error: geoError, loading: geoLoading,
    requestLocation, supported: geoSupported,
  } = useGeoLocation();

  const { shops, loading: shopsLoading } = useShops({
    search: debouncedSearch,
    isOpen: filterOpen ? true : undefined,
  });

  // Attach distance to each QuickPrint shop and sort
  const shopsWithDist = shops.map((s) => ({
    ...s,
    _distKm: coords ? haversine(coords.lat, coords.lng, s.lat, s.lng) : null,
  }));
  const sorted = [...shopsWithDist].sort((a, b) => {
    if (a._distKm == null && b._distKm == null) return (b.rating ?? 0) - (a.rating ?? 0);
    if (a._distKm == null) return 1;
    if (b._distKm == null) return -1;
    return a._distKm - b._distKm;
  });

  // OSM shops with distance
  const osmWithDist = osmShops.map((s) => ({
    ...s,
    _distKm: coords ? haversine(coords.lat, coords.lng, s.lat, s.lng) : null,
  })).sort((a, b) => (a._distKm ?? Infinity) - (b._distKm ?? Infinity));

  // Map centre
  const mapCenter = coords
    ? [coords.lat, coords.lng]
    : sorted[0]?.lat ? [sorted[0].lat, sorted[0].lng]
    : [13.0827, 80.2707]; // Chennai fallback

  const handleOrder = useCallback((shop) => {
    navigate('/print/new', { state: { shopId: shop.id } });
  }, [navigate]);

  async function handleFetchOsm() {
    if (!coords) {
      requestLocation();
      return;
    }
    setOsmLoading(true);
    setOsmError(null);
    try {
      const results = await fetchOverpassShops(coords.lat, coords.lng);
      setOsmShops(results);
      setOsmFetched(true);
    } catch (err) {
      setOsmError(err.message || 'Failed to fetch nearby shops from OpenStreetMap.');
    } finally {
      setOsmLoading(false);
    }
  }

  const selectedDist = selected
    ? (coords ? haversine(coords.lat, coords.lng, selected.lat, selected.lng) : null)
    : null;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Find Print Shops</h1>
          <p className="page-subtitle">
            {sorted.length} shop{sorted.length !== 1 ? 's' : ''} on QuickPrint
            {coords && ' · sorted by distance'}
          </p>
        </div>
        <div className="flex bg-slate-100 rounded-xl p-1">
          {[{ key: 'list', Icon: List, label: 'List' }, { key: 'map', Icon: MapPin, label: 'Map' }].map(
            ({ key, Icon, label }) => (
              <button
                key={key}
                onClick={() => setView(key)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  view === key ? 'bg-white shadow-soft text-slate-800' : 'text-slate-500'
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            )
          )}
        </div>
      </div>

      {/* ── Filters bar ── */}
      <div className="flex gap-2 flex-wrap">
        <Input
          placeholder="Search shops…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={15} />}
          containerClassName="flex-1 min-w-[200px]"
        />
        <button
          onClick={() => setFilterOpen((p) => !p)}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
            filterOpen
              ? 'border-primary-500 text-primary-700 bg-primary-50'
              : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          {filterOpen ? 'Open Only' : 'All Shops'}
        </button>

        {/* Use My Location button */}
        <button
          onClick={requestLocation}
          disabled={geoLoading || !geoSupported}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors disabled:opacity-50 ${
            coords
              ? 'border-emerald-400 text-emerald-700 bg-emerald-50'
              : 'border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          {geoLoading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : coords ? (
            <CheckCircle2 size={14} />
          ) : (
            <Navigation size={14} />
          )}
          {coords ? 'Location active' : geoLoading ? 'Locating…' : 'Use My Location'}
        </button>
      </div>

      {/* ── Geolocation error message ── */}
      {geoError && (
        <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          <span>{geoError} All shops are still listed below.</span>
        </div>
      )}
      {!geoSupported && (
        <div className="flex items-start gap-2.5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" />
          Your browser doesn't support geolocation. All shops are listed below.
        </div>
      )}

      {/* ── Main content: list + map ── */}
      <div className={view === 'map' ? 'grid lg:grid-cols-2 gap-6' : ''}>

        {/* List column */}
        <div className={view === 'map' ? 'space-y-3 max-h-[600px] overflow-y-auto pr-1' : 'grid sm:grid-cols-2 xl:grid-cols-3 gap-4'}>
          {shopsLoading ? (
            Array.from({ length: 6 }).map((_, i) => <SkeletonShopCard key={i} />)
          ) : sorted.length === 0 ? (
            <div className="col-span-full">
              <EmptyState
                icon={Printer}
                title="No shops found"
                description={
                  debouncedSearch
                    ? 'No shops match your search. Try a different name or city.'
                    : 'No QuickPrint shops are registered yet. Run the seed script or register a shop.'
                }
              />
            </div>
          ) : (
            sorted.map((shop) => (
              <ShopCard
                key={shop.id}
                shop={shop}
                onSelect={setSelected}
                selected={selected?.id === shop.id}
                distKm={shop._distKm}
              />
            ))
          )}
        </div>

        {/* Map column */}
        {view === 'map' && (
          <div className="h-[600px] rounded-2xl overflow-hidden border border-slate-200">
            <MapContainer
              center={mapCenter}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
            >
              {/* OpenStreetMap tiles — free, no API key, attribution required */}
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors'
                maxZoom={19}
              />

              <MapRecenter coords={coords} />

              {/* User location */}
              {coords && (
                <Marker position={[coords.lat, coords.lng]} icon={ICON_USER}>
                  <Popup>
                    <span className="text-sm font-medium text-primary-700">📍 Your location</span>
                  </Popup>
                </Marker>
              )}

              {/* QuickPrint shops */}
              {sorted.filter((s) => s.lat && s.lng).map((shop) => (
                <Marker key={shop.id} position={[shop.lat, shop.lng]} icon={ICON_QP}>
                  <Popup>
                    <div className="text-sm space-y-1.5 min-w-[180px]">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold">{shop.name}</span>
                        {shop.verified && (
                          <span className="text-emerald-600 text-xs flex items-center gap-0.5">
                            <ShieldCheck size={11} /> Verified
                          </span>
                        )}
                      </div>
                      <p className="text-slate-500 text-xs">{shop.city}</p>
                      <p className={shop.isOpen ? 'text-emerald-600 text-xs font-medium' : 'text-red-500 text-xs font-medium'}>
                        {shop.isOpen ? '● Open' : '● Closed'}
                      </p>
                      {shop._distKm != null && (
                        <p className="text-primary-600 text-xs font-medium">
                          {distLabel(shop._distKm)} away
                        </p>
                      )}
                      <button
                        onClick={() => setSelected(shop)}
                        className="text-primary-600 text-xs font-medium hover:underline"
                      >
                        View details →
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {/* OSM-only shops */}
              {osmWithDist.filter((s) => s.lat && s.lng).map((shop) => (
                <Marker key={shop.id} position={[shop.lat, shop.lng]} icon={ICON_OSM}>
                  <Popup>
                    <div className="text-sm space-y-1.5 min-w-[180px]">
                      <span className="font-medium text-slate-700">{shop.name}</span>
                      <p className="text-slate-400 text-xs">Not on QuickPrint</p>
                      {shop._distKm != null && (
                        <p className="text-slate-500 text-xs">{distLabel(shop._distKm)} away</p>
                      )}
                      <a
                        href={`https://www.openstreetmap.org/directions?to=${shop.lat},${shop.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary-600 text-xs font-medium hover:underline flex items-center gap-1"
                      >
                        <Navigation size={11} /> Directions
                      </a>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        )}
      </div>

      {/* ── Nearby shops from OpenStreetMap ── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="section-heading">Nearby Print &amp; Copy Shops</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Real shops from OpenStreetMap within 5 km · not on QuickPrint yet
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleFetchOsm}
            loading={osmLoading}
            leftIcon={!osmLoading && <Navigation size={14} />}
          >
            {osmFetched ? 'Refresh' : coords ? 'Find Nearby Shops' : 'Enable Location First'}
          </Button>
        </div>

        {osmError && (
          <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            {osmError}
          </div>
        )}

        {!osmFetched && !osmLoading && (
          <p className="text-sm text-slate-400 py-4 text-center">
            Click "Find Nearby Shops" to search OpenStreetMap for real print shops near you.
          </p>
        )}

        {osmFetched && osmWithDist.length === 0 && !osmLoading && (
          <p className="text-sm text-slate-400 py-4 text-center">
            No print or copy shops found within 5 km on OpenStreetMap.
          </p>
        )}

        {osmWithDist.length > 0 && (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {osmWithDist.map((shop) => (
              <OsmShopCard key={shop.id} shop={shop} distKm={shop._distKm} />
            ))}
          </div>
        )}
      </div>

      {/* ── Shop detail modal ── */}
      {selected && (
        <ShopDetailModal
          shop={selected}
          distKm={selectedDist}
          onClose={() => setSelected(null)}
          onOrder={handleOrder}
        />
      )}
    </div>
  );
}
