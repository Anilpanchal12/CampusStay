import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import ConfirmModal from '../common/ConfirmModal';
import PageTitle from '../common/PageTitle';
import ThemeToggle from '../common/ThemeToggle';
import { studentService } from '../../services/studentService';
import { getInitials } from '../../utils/helpers';
import { useNavigate } from 'react-router-dom';

export default function StudentProfile({ data, loading, refetch }) {
  const { user, logout } = useAuth();
  const { success, error } = useNotification();
  const navigate = useNavigate();
  const [confirmExit, setConfirmExit] = useState(false);
  const [exiting, setExiting] = useState(false);

  const handleRequestExit = async () => {
    setExiting(true);
    try {
      const res = await studentService.requestExit();
      success(res.message || 'Exit request submitted.');
      setConfirmExit(false);
    } catch (err) { error(err?.response?.data?.error || 'Failed to submit'); }
    finally { setExiting(false); }
  };

  const profile = data?.profile;

  return (
    <div className="animate-section">
      <PageTitle title="Profile" />
      <div className="section-header">
        <h1 className="section-title">Profile & Settings</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <div className="card-solid" style={{ padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #4338ca, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1.4rem' }}>
              {getInitials(profile?.name)}
            </div>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{profile?.name}</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{profile?.roll_no}</p>
            </div>
          </div>
          {[['Email', profile?.email], ['Phone', profile?.phone || 'N/A'], ['Gender', profile?.gender || 'N/A'], ['Course', profile?.course || 'N/A'], ['Room', profile?.room || 'Not assigned'], ['Guardian', profile?.guardian_name || 'N/A']].map(([k,v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>{k}</span>
              <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{v}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card-solid" style={{ padding: 24 }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: 12 }}>Appearance</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.875rem' }}>Theme</span>
              <ThemeToggle />
            </div>
          </div>
          <div className="card-solid" style={{ padding: 24, borderLeft: '3px solid var(--color-danger)' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--color-danger)', marginBottom: 8 }}>Danger Zone</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 14 }}>Request to permanently delete your profile. The warden must approve this action.</p>
            <button className="btn-danger-custom" onClick={() => setConfirmExit(true)}>
              <i className="bi bi-trash3-fill" /> Delete Profile
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmExit}
        onClose={() => setConfirmExit(false)}
        onConfirm={handleRequestExit}
        title="Delete Profile"
        message="Are you sure you want to request profile deletion?\n\nThis will permanently remove your data. The Warden must approve this action."
        confirmText="Submit Exit Request"
        confirmVariant="danger"
        loading={exiting}
      />
    </div>
  );
}
