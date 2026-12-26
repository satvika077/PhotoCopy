import { useNavigate } from 'react-router-dom';
import {
  Upload, SlidersHorizontal, MapPin, CreditCard,
  Activity, PackageCheck, Printer, Star, Users,
  ShieldCheck, Zap, Clock, ArrowRight, CheckCircle2,
} from 'lucide-react';
import Button from '@components/Button';
import { StarRating } from '@components/StarRating';

// ── How It Works steps ──────────────────────────────────────────────────────
const STEPS = [
  { icon: Upload,           color: 'bg-primary-100 text-primary-600',  step: '01', title: 'Upload Document',   desc: 'Drag & drop your PDF, JPG, or PNG. Up to 20MB supported.' },
  { icon: SlidersHorizontal,color: 'bg-accent-100 text-accent-600',   step: '02', title: 'Customize Print',    desc: 'Set copies, color mode, sides, and binding options.' },
  { icon: MapPin,           color: 'bg-emerald-100 text-emerald-600', step: '03', title: 'Select Shop',        desc: 'Browse nearby shops on a live map, compare prices and ratings.' },
  { icon: CreditCard,       color: 'bg-violet-100 text-violet-600',   step: '04', title: 'Pay Online',         desc: 'Secure payment via Razorpay. UPI, cards, and wallets accepted.' },
  { icon: Activity,         color: 'bg-rose-100 text-rose-600',       step: '05', title: 'Track in Real Time', desc: 'Live 6-stage order tracker so you always know the status.' },
  { icon: PackageCheck,     color: 'bg-amber-100 text-amber-600',     step: '06', title: 'Pickup & Done',      desc: 'Get notified when ready. Walk in, show your QR pass, collect.' },
];

// ── Student features ────────────────────────────────────────────────────────
const STUDENT_FEATURES = [
  { icon: Zap,        title: 'Lightning Fast',     desc: 'Place a print order in under 2 minutes from your phone.' },
  { icon: MapPin,     title: 'Nearby Shops',       desc: 'Map view with distance, ratings, and live open/closed status.' },
  { icon: Clock,      title: 'Real-Time Tracking', desc: '6-stage order tracker with push notifications at each step.' },
  { icon: ShieldCheck,title: 'Secure Payments',    desc: 'Razorpay-powered checkout — UPI, Netbanking, Cards accepted.' },
];

// ── Shop owner features ─────────────────────────────────────────────────────
const SHOP_FEATURES = [
  { icon: Activity,   title: 'Live Order Terminal', desc: 'All incoming orders in real time. Accept, print, mark ready — one click.' },
  { icon: Star,       title: 'Revenue Analytics',   desc: 'Daily/weekly revenue charts, print type breakdowns, and order trends.' },
  { icon: SlidersHorizontal, title: 'Custom Pricing', desc: 'Set your own B&W, colour, binding, and discount rates.' },
  { icon: Users,      title: 'Build Your Customer Base', desc: 'Ratings, reviews, and a public profile page visible to all students.' },
];

// ── Testimonials ────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  { name: 'Arun Sharma', college: 'Anna University, Chennai', rating: 5, text: 'Ordered 50 pages of notes at midnight and picked them up by 9 AM. Absolutely seamless!' },
  { name: 'Divya Krishnan', college: 'PSG College, Coimbatore', rating: 5, text: 'The live tracker is brilliant. I knew exactly when my project report was ready.' },
  { name: 'Rahul Menon', college: 'NIT Trichy', rating: 4, text: 'As a shop owner, the order terminal has cut my confusion to zero. Revenue is up 30%.' },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="pt-16"> {/* offset for fixed navbar */}

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex items-center bg-hero-pattern overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-accent-50" />
        {/* Decorative blobs */}
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-72 h-72 bg-accent-200/30 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left copy */}
          <div className="space-y-8 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
              <Printer size={14} />
              Smart Printing for College Students
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight text-balance">
              Print Smarter,
              <span className="gradient-text"> Not Harder</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-lg leading-relaxed">
              Upload your documents, customise print settings, pick a nearby shop,
              pay online and track every step — all from one platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/register')}
                rightIcon={<ArrowRight size={18} />}
              >
                Start Printing Free
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/shops')}
                leftIcon={<MapPin size={18} />}
              >
                Find Nearby Shops
              </Button>
            </div>
            {/* Trust strip */}
            <div className="flex items-center gap-6 text-sm text-slate-500 pt-2">
              {['1,200+ Students', '40+ Print Shops', '4.8★ Average Rating'].map((t) => (
                <div key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-success-500" />
                  {t}
                </div>
              ))}
            </div>
          </div>

          {/* Right illustration — animated mock UI */}
          <div className="hidden lg:flex items-center justify-center animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <div className="relative w-full max-w-md">
              {/* Main card */}
              <div className="bg-white rounded-3xl shadow-strong p-6 space-y-5 border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-800">Order #QP7F2K</span>
                  <span className="badge-green animate-pulse-slow">● Printing</span>
                </div>
                {/* Progress bar */}
                <div className="space-y-3">
                  {['Order Placed', 'Payment Confirmed', 'Order Received', 'Printing'].map((s, i) => (
                    <div key={s} className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${i < 3 ? 'bg-success-500' : 'bg-primary-600 animate-pulse-slow'}`}>
                        {i < 3 ? <CheckCircle2 size={12} className="text-white" /> : <span className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <span className={`text-sm ${i === 3 ? 'text-primary-700 font-semibold' : 'text-slate-500'}`}>{s}</span>
                      {i < 3 && <span className="ml-auto text-xs text-slate-400">✓</span>}
                    </div>
                  ))}
                </div>
                <div className="bg-slate-50 rounded-xl p-4 text-sm space-y-1.5 text-slate-600">
                  <div className="flex justify-between"><span>25 pages × 2 copies (B&W)</span><span>₹45.00</span></div>
                  <div className="flex justify-between"><span>Spiral binding</span><span>₹30.00</span></div>
                  <div className="flex justify-between font-semibold text-slate-800 border-t border-slate-200 pt-1.5 mt-1.5"><span>Total</span><span>₹75.00</span></div>
                </div>
              </div>
              {/* Floating badge */}
              <div className="absolute -top-4 -right-4 bg-accent-500 text-white rounded-2xl px-4 py-2 shadow-glow-accent text-sm font-semibold animate-bounce-gentle">
                Ready in 15 min!
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-3">
            <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">Simple Process</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">How QuickPrint Works</h2>
            <p className="text-slate-500 max-w-xl mx-auto">From upload to pickup in six straightforward steps</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {STEPS.map(({ icon: Icon, color, step, title, desc }) => (
              <div key={step} className="card-hover group space-y-4">
                <div className="flex items-start justify-between">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}>
                    <Icon size={22} />
                  </div>
                  <span className="text-3xl font-black text-slate-100 group-hover:text-slate-200 transition-colors">{step}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── For Students ─────────────────────────────────────────────────── */}
      <section id="for-students" className="py-24 bg-gradient-to-br from-primary-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="space-y-3">
              <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">For Students</span>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">Print Anything,<br />Anytime, Anywhere</h2>
              <p className="text-slate-500 leading-relaxed">
                No more last-minute runs or waiting in queues. Schedule your print job
                from your hostel room and pick it up when it's ready.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {STUDENT_FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3 p-4 bg-white rounded-2xl border border-primary-100 shadow-soft">
                  <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-primary-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800 text-sm">{title}</p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="primary" size="lg" onClick={() => navigate('/register')} rightIcon={<ArrowRight size={18} />}>
              Create Free Account
            </Button>
          </div>
          {/* Stats block */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: '2 min', label: 'Avg. order time',    color: 'from-primary-500 to-primary-700' },
              { value: '40+',   label: 'Partner shops',      color: 'from-accent-500 to-accent-700'   },
              { value: '4.8★',  label: 'Student rating',     color: 'from-emerald-500 to-emerald-700' },
              { value: '₹1/pg', label: 'Starting price',     color: 'from-violet-500 to-violet-700'   },
            ].map(({ value, label, color }) => (
              <div key={label} className={`bg-gradient-to-br ${color} rounded-3xl p-6 text-white shadow-medium`}>
                <div className="text-3xl font-black mb-1">{value}</div>
                <div className="text-sm opacity-80">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── For Shop Owners ──────────────────────────────────────────────── */}
      <section id="for-shops" className="py-24 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="space-y-3">
              <span className="text-sm font-semibold text-accent-400 uppercase tracking-wider">For Shop Owners</span>
              <h2 className="text-3xl sm:text-4xl font-bold">Run Your Print Shop<br />Like a Pro</h2>
              <p className="text-slate-400 leading-relaxed">
                QuickPrint gives your shop a digital storefront, live order management,
                and revenue analytics — all in one dashboard.
              </p>
            </div>
            <div className="space-y-4">
              {SHOP_FEATURES.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4 p-4 bg-slate-800 rounded-2xl">
                  <div className="w-10 h-10 bg-accent-500/20 rounded-xl flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-accent-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <Button
              variant="accent"
              size="lg"
              onClick={() => navigate('/register?role=shop_owner')}
              rightIcon={<ArrowRight size={18} />}
            >
              Register Your Shop
            </Button>
          </div>
          {/* Dashboard preview illustration */}
          <div className="bg-slate-800 rounded-3xl p-6 space-y-4 border border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-white">Today's Overview</span>
              <span className="badge-orange">Live</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Today's Revenue", value: '₹2,340', up: '+12%' },
                { label: 'Active Orders',    value: '8',       up: '+3'   },
              ].map(({ label, value, up }) => (
                <div key={label} className="bg-slate-700 rounded-2xl p-4">
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{value}</p>
                  <p className="text-xs text-success-400 mt-0.5">{up} today</p>
                </div>
              ))}
            </div>
            {/* Fake bar chart */}
            <div className="space-y-2 pt-2">
              <p className="text-xs text-slate-400">Orders this week</p>
              <div className="flex items-end gap-2 h-16">
                {[40, 65, 50, 80, 70, 90, 60].map((h, i) => (
                  <div key={i} className="flex-1 bg-primary-500/30 rounded-t-lg relative overflow-hidden">
                    <div
                      className="absolute bottom-0 left-0 right-0 bg-primary-500 rounded-t-lg transition-all"
                      style={{ height: `${h}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => <span key={d}>{d}</span>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14 space-y-3">
            <span className="text-sm font-semibold text-primary-600 uppercase tracking-wider">Testimonials</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">Loved by Students & Shops</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, college, rating, text }) => (
              <div key={name} className="card space-y-4">
                <StarRating rating={rating} size={16} showValue={false} />
                <p className="text-slate-600 text-sm leading-relaxed">"{text}"</p>
                <div>
                  <p className="font-semibold text-slate-800 text-sm">{name}</p>
                  <p className="text-xs text-slate-400">{college}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ────────────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold">Ready to Print Smarter?</h2>
          <p className="text-primary-200 text-lg">
            Join thousands of students who've ditched the queue. It's free to get started.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/register')}
              rightIcon={<ArrowRight size={18} />}
            >
              Create Student Account
            </Button>
            <Button
              size="lg"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/20"
              onClick={() => navigate('/register?role=shop_owner')}
            >
              Register My Shop
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
