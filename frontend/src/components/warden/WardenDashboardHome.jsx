import PageTitle from '../common/PageTitle';
import Loader from '../common/Loader';

function StatCard({ icon, label, value, color, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-card-icon" style={{ background: `linear-gradient(135deg, ${color}22, ${color}11)` }}>
        <i className={`bi ${icon}`} style={{ color, fontSize: '1.3rem' }} />
      </div>
      <div>
        <div className="stat-card-value">{value}</div>
        <div className="stat-card-label">{label}</div>
        {sub && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function WardenDashboardHome({ data, loading }) {
  if (loading && !data) return <Loader />;
  if (!data) return null;

  const students = data.students || [];
  const stats = data.stats || {};
  const fees = data.fees || [];
  const leaves = data.leaves || [];
  const complaints = data.complaints || [];
  const roomRequests = data.room_requests || [];
  const exitRequests = data.exit_requests || [];

  const activeStudents = students.filter(s => s.is_active).length;
  const pendingFees = fees.filter(f => f.status === 'Pending');
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').length;
  const openComplaints = complaints.filter(c => c.status === 'Open').length;
  const vacantBeds = stats.vacant || 0;
  const pendingRooms = roomRequests.filter(r => r.status === 'Pending').length;
  const totalPendingFees = pendingFees.reduce((s, f) => s + Number(f.amount), 0);

  return (
    <div className="animate-section">
      <PageTitle title="Warden Dashboard" />
      <div className="section-header">
        <div>
          <h1 className="section-title">Admin Dashboard</h1>
          <p className="section-subtitle">Overview of all hostel operations.</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16, marginBottom: 24 }}>
        <StatCard icon="bi-people-fill" label="Active Students" value={activeStudents} color="#4338ca" />
        <StatCard icon="bi-door-open-fill" label="Vacant Beds" value={vacantBeds} color="#10b981" />
        <StatCard icon="bi-cash-stack" label="Pending Dues" value={`\u20B9${Number(totalPendingFees).toLocaleString('en-IN')}`} color="#ef4444" sub={`${pendingFees.length} invoices`} />
        <StatCard icon="bi-calendar-x-fill" label="Leave Requests" value={pendingLeaves} color="#f59e0b" />
        <StatCard icon="bi-chat-left-dots-fill" label="Open Complaints" value={openComplaints} color="#8b5cf6" />
        <StatCard icon="bi-building-fill" label="Room Requests" value={pendingRooms} color="#06b6d4" />
      </div>

      {/* Quick-action cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {/* Recent students */}
        <div className="card-solid" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Recent Students</h3>
          {students.slice(0, 5).map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < 4 ? '1px solid var(--border-subtle)' : 'none' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #4338ca, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.72rem', flexShrink: 0 }}>
                {s.name?.[0] || 'S'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 600, fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</p>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.roll_no}</p>
              </div>
              <span className={`badge-status ${s.is_active ? 'badge-approved' : 'badge-rejected'}`}>{s.is_active ? 'Active' : 'Deactivated'}</span>
            </div>
          ))}
          {!students.length && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No students yet.</p>}
        </div>

        {/* Exit Requests */}
        <div className="card-solid" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Pending Exit Requests</h3>
          {exitRequests.length ? exitRequests.map(r => (
            <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.875rem' }}>
              <p style={{ fontWeight: 600 }}>{r.student}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Requested profile deletion</p>
            </div>
          )) : <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No exit requests.</p>}
        </div>
      </div>
    </div>
  );
}
