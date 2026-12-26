import { useState } from 'react';
import { User, Mail, Phone, Save } from 'lucide-react';
import { useAuth } from '@hooks/useAuth';
import { useToast } from '@context/ToastContext';
import { apiPut } from '@services/api.service';
import Button from '@components/Button';
import { Input } from '@components/Input';
import { getInitials } from '@utils/formatters';

export default function CustomerSettings() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    displayName: profile?.displayName ?? '',
    phone:       profile?.phone ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState({});

  function set(field, value) {
    setForm((p) => ({ ...p, [field]: value }));
    if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }));
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!form.displayName.trim() || form.displayName.length < 2) {
      setErrors({ displayName: 'Name must be at least 2 characters' });
      return;
    }
    setLoading(true);
    try {
      await apiPut('/auth/profile', form);
      await refreshProfile();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-fade-up">
      <div>
        <h1 className="page-title">Account Settings</h1>
        <p className="page-subtitle">Manage your profile information</p>
      </div>

      {/* Avatar */}
      <div className="card flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-primary-600 text-white text-xl font-bold flex items-center justify-center shrink-0">
          {getInitials(profile?.displayName ?? '')}
        </div>
        <div>
          <p className="font-semibold text-slate-800">{profile?.displayName}</p>
          <p className="text-sm text-slate-500">{profile?.email}</p>
          <span className="badge-blue mt-1 capitalize">{profile?.role?.replace('_', ' ')}</span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="card space-y-5">
        <h2 className="section-heading">Profile Information</h2>

        <Input
          label="Full name"
          value={form.displayName}
          onChange={(e) => set('displayName', e.target.value)}
          error={errors.displayName}
          leftIcon={<User size={16} />}
          required
        />
        <Input
          label="Email address"
          value={profile?.email ?? ''}
          leftIcon={<Mail size={16} />}
          disabled
          hint="Email cannot be changed here"
        />
        <Input
          label="Phone number"
          type="tel"
          value={form.phone}
          onChange={(e) => set('phone', e.target.value)}
          leftIcon={<Phone size={16} />}
          hint="Used for order notifications"
        />

        <Button type="submit" loading={loading} leftIcon={<Save size={16} />}>
          Save Changes
        </Button>
      </form>
    </div>
  );
}
