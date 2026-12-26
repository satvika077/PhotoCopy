import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '@layouts/AuthLayout';
import Button from '@components/Button';
import { Input } from '@components/Input';
import { useToast } from '@context/ToastContext';
import { resetPassword } from '@services/auth.service';
import { isValidEmail } from '@utils/validators';

export default function ForgotPassword() {
  const { toast } = useToast();
  const [email, setEmail]     = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email || !isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      // Don't reveal if email exists — show generic success to prevent enumeration
      setSent(true);
      // Still log the real error in dev
      if (import.meta.env.DEV) console.warn(err);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <AuthLayout title="Check your inbox" subtitle="Password reset instructions sent">
        <div className="text-center space-y-6">
          <div className="w-16 h-16 bg-success-50 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={32} className="text-success-500" />
          </div>
          <div className="space-y-2">
            <p className="text-slate-600 text-sm leading-relaxed">
              If <strong>{email}</strong> is registered, you'll receive a reset link shortly.
              Check your spam folder if you don't see it within a few minutes.
            </p>
          </div>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setSent(false)}
          >
            Send again
          </Button>
          <Link
            to="/login"
            className="flex items-center justify-center gap-1.5 text-sm text-primary-600 hover:text-primary-800 font-medium"
          >
            <ArrowLeft size={14} />
            Back to Sign In
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email and we'll send a reset link"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(''); }}
          error={error}
          leftIcon={<Mail size={16} />}
          required
        />

        <Button type="submit" fullWidth loading={loading} size="lg">
          Send Reset Link
        </Button>
      </form>

      <Link
        to="/login"
        className="flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 font-medium mt-5"
      >
        <ArrowLeft size={14} />
        Back to Sign In
      </Link>
    </AuthLayout>
  );
}
