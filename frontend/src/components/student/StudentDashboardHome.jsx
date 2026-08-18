import Loader from '../common/Loader';
import StatusBadge from '../common/StatusBadge';
import PageTitle from '../common/PageTitle';
import { formatDate, formatCurrency } from '../../utils/helpers';

function StatCard({ icon, label, value, color, gradient }) {
  return (
    <div className="stat-card">
      <div className="stat-card-icon" style={{ background: gradient || `linear-gradient(135deg, ${color}22, ${color}11)` }}>
        <i className={`bi ${icon}`} style={{ color: color || 'var(--color-primary)', fontSize: '1.3rem' }} />
      </div>
      <div>
        <div className="stat-card-value">{value}</div>
        <div className="stat-card-label">{label}</div>
      </div>
    </div>
  );
}

export default function StudentDashboardHome({ data, loading }) {
  if (loading && !data) return <Loader />;
  if (!data) return null;

  const { profile, warden_info, settings, fees, leaves, complaints, room_requests } = data;
  const pendingFees = fees?.filter(f => f.status === 'Pending') || [];
  const pendingLeaves = leaves?.filter(l => l.status === 'Pending') || [];
  const openComplaints = complaints?.filter(c => c.status === 'Open') || [];

  return (
    <div className="animate-section">
      <PageTitle title="Dashboard" />
      <div className="section-header">
        <div>
          <h1 className="section-title">Welcome back, {profile?.name?.split(' ')[0]}! 👋</h1>
          <p className="section-subtitle">Here's an overview of your hostel life.</p>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard icon="bi-door-open-fill" label="Your Room" value={profile?.room || 'Not Assigned'} color="#4338ca" />
        <StatCard icon="bi-credit-card-fill" label="Pending Fees" value={pendingFees.length} color="#ef4444" />
        <StatCard icon="bi-calendar-check-fill" label="Leave Requests" value={pendingLeaves.length} color="#f59e0b" />
        <StatCard icon="bi-chat-left-dots-fill" label="Open Complaints" value={openComplaints.length} color="#10b981" />
      </div>

      {/* Profile + Warden cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div className="card-solid" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #4338ca, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '1.2rem' }}>
              {profile?.name?.[0] || 'S'}
            </div>
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: 2 }}>{profile?.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Student</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[['Roll No', profile?.roll_no || 'N/A'], ['Gender', profile?.gender || 'N/A'], ['Email', profile?.email || 'N/A']].map(([k,v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {warden_info && (
          <div className="card-solid" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 14 }}>Your Warden</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[['Name', warden_info.name], ['Email', warden_info.email], ['Phone', warden_info.phone]].map(([k,v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>{v || 'N/A'}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Announcements & Rules */}
      {settings && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div className="card-solid" style={{ padding: 24, borderLeft: '3px solid var(--color-warning)' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-warning)', marginBottom: 10 }}>
              <i className="bi bi-megaphone-fill" style={{ marginRight: 6 }} />Announcements
            </h3>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {settings.general_notes || 'No new announcements.'}
            </p>
          </div>
          <div className="card-solid" style={{ padding: 24, borderLeft: '3px solid var(--color-primary)' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: 10 }}>
              <i className="bi bi-shield-check-fill" style={{ marginRight: 6 }} />Hostel Rules
            </h3>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {settings.hostel_rules || 'Standard hostel rules apply.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
