import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { wardenService } from '../../services/wardenService';
import ThemeToggle from '../common/ThemeToggle';
import PageTitle from '../common/PageTitle';
import { getInitials } from '../../utils/helpers';

export default function WardenProfile({ data, loading, refetch }) {
  const { user } = useAuth();
  const { success, error } = useNotification();

  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: ''
  });
  const [notes, setNotes] = useState(data?.settings?.general_notes || '');
  const [rules, setRules] = useState(data?.settings?.hostel_rules || '');
  const [saving, setSaving] = useState('');

  useEffect(() => {
    if (data?.settings) {
      setNotes(data.settings.general_notes || '');
      setRules(data.settings.hostel_rules || '');
    }
  }, [data?.settings]);

  const handleSaveProfile = async () => {
    setSaving('profile');
    try {
      const payload = {};
      if (profileForm.name.trim()) payload.name = profileForm.name;
      if (profileForm.email.trim()) payload.email = profileForm.email;
      if (profileForm.phone.trim()) payload.phone = profileForm.phone;
      if (profileForm.password && profileForm.password.trim()) payload.password = profileForm.password;

      if (Object.keys(payload).length === 0) {
        success('No changes to save.');
        return;
      }

      await wardenService.updateProfile(payload);
      success('Profile updated!');
      setProfileForm({ name: '', email: '', phone: '', password: '' });
      if (refetch) refetch();
    } catch (err) { error(err?.response?.data?.error || 'Failed'); }
    finally { setSaving(''); }
  };

  const handleSaveNotes = async () => {
    setSaving('notes');
    try {
      await wardenService.updateNotes({ general_notes: notes });
      success('Announcements updated!');
    } catch (err) { error('Failed to update'); }
    finally { setSaving(''); }
  };

  const handleSaveRules = async () => {
    setSaving('rules');
    try {
      await wardenService.updateRules({ hostel_rules: rules });
      success('Rules updated!');
    } catch (err) { error('Failed to update'); }
    finally { setSaving(''); }
  };

  return (
    <div className="animate-section">
      <PageTitle title="Settings" />
      <div className="section-header">
        <h1 className="section-title">Settings & Profile</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {/* Profile */}
        <div className="card-solid" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #4338ca, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1.2rem' }}>
              {getInitials(user?.name)}
            </div>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 800 }}>{user?.name}</h2>
              <p style={{ fontSize: '0.78rem', color: 'var(--color-primary)' }}>Warden Admin</p>
            </div>
          </div>
          {['name', 'email', 'phone', 'password'].map(field => (
            <div key={field} className="form-field">
              <label className="form-label">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
              <input 
                type={field === 'password' ? 'password' : 'text'}
                className="form-control-custom" 
                value={profileForm[field] || ''}
                placeholder={field === 'password' ? 'Leave blank to keep current' : (user?.[field] || `Current ${field}`)}
                onChange={e => setProfileForm(p => ({ ...p, [field]: e.target.value }))} 
              />
            </div>
          ))}
          <button className="btn-primary-custom" onClick={handleSaveProfile} disabled={saving === 'profile'}>
            {saving === 'profile' ? 'Saving...' : <><i className="bi bi-floppy-fill" /> Save Profile</>}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Appearance */}
          <div className="card-solid" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: 12 }}>Appearance</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.875rem' }}>Theme</span>
              <ThemeToggle />
            </div>
          </div>

          {/* Announcements */}
          <div className="card-solid" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: 12 }}>Announcements</h3>
            <textarea className="form-control-custom" rows={4} value={notes}
              onChange={e => setNotes(e.target.value)} placeholder="Write announcements visible to all students..." />
            <button className="btn-primary-custom" style={{ marginTop: 10 }} onClick={handleSaveNotes} disabled={saving === 'notes'}>
              {saving === 'notes' ? 'Saving...' : 'Update'}
            </button>
          </div>

          {/* Rules */}
          <div className="card-solid" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: 12 }}>Hostel Rules</h3>
            <textarea className="form-control-custom" rows={4} value={rules}
              onChange={e => setRules(e.target.value)} placeholder="Enter hostel rules..." />
            <button className="btn-primary-custom" style={{ marginTop: 10 }} onClick={handleSaveRules} disabled={saving === 'rules'}>
              {saving === 'rules' ? 'Saving...' : 'Update'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
