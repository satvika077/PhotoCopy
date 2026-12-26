import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User, Mail, Lock, Phone, UserPlus, GraduationCap, Store } from 'lucide-react';
import { AuthLayout } from '@layouts/AuthLayout';
import Button from '@components/Button';
import { Input } from '@components/Input';
import { useToast } from '@context/ToastContext';
import { registerWithEmail, loginWithGoogle } from '@services/auth.service';
import { validateRegisterForm } from '@utils/validators';

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const defaultRole = searchParams.get('role') === 'shop_owner' ? 'shop_owner' : 'customer';

  const [form, setForm] = useState({
    displayName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: defaultRole,
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  function set(field, value) {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }));
  }

  async function handleRegister(e) {
    e.preventDefault();
    const { valid, errors: validationErrors } = validateRegisterForm(form);
    if (!valid) { setErrors(validationErrors); return; }

    setLoading(true);
    try {
      await registerWithEmail(form);
      toast.success('Account created! Welcome to QuickPrint.');
      const dest = form.role === 'shop_owner' ? '/shop/dashboard' : '/dashboard';
      navigate(dest, { replace: true });
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setErrors({ email: 'This email is already registered. Try signing in.' });
      } else {
        toast.error(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleRegister() {
    setGoogleLoading(true);
    try {
      const user = await loginWithGoogle(form.role);
      // Returns null when falling back to redirect — browser navigates away
      if (!user) return;
      const dest = form.role === 'shop_owner' ? '/shop/dashboard' : '/dashboard';
      toast.success('Signed up with Google!');
      navigate(dest, { replace: true });
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        toast.error(err.message || 'Google sign-up failed');
      }
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Start printing smarter today — it's free">

      {/* Role toggle */}
      <div className="flex rounded-xl bg-slate-100 p-1 mb-6" role="radiogroup" aria-label="Account type">
        {[
          { value: 'customer',   label: 'Student / Customer', icon: GraduationCap },
          { value: 'shop_owner', label: 'Shop Owner',         icon: Store         },
        ].map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={form.role === value}
            onClick={() => set('role', value)}
            className={[
              'flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200',
              form.role === value
                ? 'bg-white text-primary-700 shadow-soft'
                : 'text-slate-500 hover:text-slate-700',
            ].join(' ')}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Google */}
      <button
        type="button"
        onClick={handleGoogleRegister}
        disabled={googleLoading || loading}
        className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 mb-5"
      >
        {googleLoading ? (
          <span className="w-5 h-5 border-2 border-slate-300 border-t-primary-600 rounded-full animate-spin" />
        ) : (
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
        )}
        Continue with Google
      </button>

      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 h-px bg-slate-200" />
        <span className="text-xs text-slate-400 font-medium">OR</span>
        <div className="flex-1 h-px bg-slate-200" />
      </div>

      {/* Form */}
      <form onSubmit={handleRegister} noValidate className="space-y-4">
        <Input
          label="Full name"
          type="text"
          placeholder="Your full name"
          autoComplete="name"
          value={form.displayName}
          onChange={(e) => set('displayName', e.target.value)}
          error={errors.displayName}
          leftIcon={<User size={16} />}
          required
        />
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={(e) => set('email', e.target.value)}
          error={errors.email}
          leftIcon={<Mail size={16} />}
          required
        />
        <Input
          label="Phone number"
          type="tel"
          placeholder="+91 98765 43210"
          autoComplete="tel"
          value={form.phone}
          onChange={(e) => set('phone', e.target.value)}
          error={errors.phone}
          leftIcon={<Phone size={16} />}
          hint="Optional — used for order notifications"
        />
        <Input
          label="Password"
          type="password"
          placeholder="Min 8 characters"
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => set('password', e.target.value)}
          error={errors.password}
          leftIcon={<Lock size={16} />}
          required
        />
        <Input
          label="Confirm password"
          type="password"
          placeholder="Repeat your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={(e) => set('confirmPassword', e.target.value)}
          error={errors.confirmPassword}
          leftIcon={<Lock size={16} />}
          required
        />

        <p className="text-xs text-slate-400">
          By registering, you agree to our{' '}
          <Link to="/terms" className="text-primary-600 hover:underline">Terms of Service</Link>{' '}
          and{' '}
          <Link to="/privacy" className="text-primary-600 hover:underline">Privacy Policy</Link>.
        </p>

        <Button type="submit" fullWidth loading={loading} size="lg" leftIcon={<UserPlus size={16} />}>
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-slate-500 mt-5">
        Already have an account?{' '}
        <Link to="/login" className="text-primary-600 hover:text-primary-800 font-medium">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
