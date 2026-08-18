import { useState, useCallback } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import ThemeToggle from '../components/common/ThemeToggle';
import Toast from '../components/common/Toast';
import { getInitials } from '../utils/helpers';

const NAV_ITEMS = [
  { to: '/warden/dashboard', icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/warden/students', icon: 'bi-people-fill', label: 'Students' },
  { to: '/warden/rooms', icon: 'bi-building-fill', label: 'Room Allocation' },
  { to: '/warden/presence', icon: 'bi-geo-alt-fill', label: 'Presence' },
  { to: '/warden/mess', icon: 'bi-cup-hot-fill', label: 'Mess' },
  { to: '/warden/fees', icon: 'bi-cash-stack', label: 'Fees' },
  { to: '/warden/leaves', icon: 'bi-calendar-x-fill', label: 'Leave Approvals' },
  { to: '/warden/complaints', icon: 'bi-exclamation-triangle-fill', label: 'Complaints' },
  { to: '/warden/records', icon: 'bi-archive-fill', label: 'Records' },
  { to: '/warden/profile', icon: 'bi-gear-fill', label: 'Settings' },
];

export default function WardenLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { success } = useNotification();
  const navigate = useNavigate();

  const handleLogout = useCallback(async () => {
    await logout();
    success('Logged out successfully');
    navigate('/login');
  }, [logout, navigate, success]);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 'var(--z-sidebar)', backdropFilter: 'blur(4px)' }} />
      )}

      <aside style={{
        width: 'var(--sidebar-width)', flexShrink: 0, height: '100vh', overflowY: 'auto',
        background: 'var(--sidebar-bg)', backdropFilter: 'blur(24px) saturate(160%)',
        borderRight: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', zIndex: 'var(--z-sidebar)'
      }}>
        <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #4338ca, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', flexShrink: 0 }}>
            🏛
          </div>
          <div>
            <p style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-heading)', lineHeight: 1.2 }}>HostelHub</p>
            <p style={{ fontSize: '0.7rem', color: 'var(--color-primary)', fontWeight: 600 }}>Warden Admin</p>
          </div>
        </div>

        <div style={{ padding: '16px', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #4338ca, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
              {getInitials(user?.name)}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-heading)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name || 'Warden'}</p>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Administrator</p>
            </div>
          </div>
        </div>

        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)' }}>
          <ThemeToggle />
        </div>

        <nav style={{ flex: 1, padding: '8px' }} aria-label="Warden navigation">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
                borderRadius: 'var(--radius-md)', margin: '2px 0', textDecoration: 'none',
                fontWeight: isActive ? 600 : 500, fontSize: '0.875rem',
                background: isActive ? 'var(--sidebar-active-bg)' : 'transparent',
                color: isActive ? 'var(--sidebar-active-color)' : 'var(--text-body)',
                transition: 'all var(--transition-fast)',
              })}
            >
              {({ isActive }) => (
                <>
                  <i className={`bi ${item.icon}`} style={{ fontSize: '1rem', flexShrink: 0, opacity: isActive ? 1 : 0.7 }} />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '8px 8px 16px' }}>
          <button
            onClick={handleLogout}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.08)', color: 'var(--color-danger)', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 10 }}
          >
            <i className="bi bi-box-arrow-right" style={{ fontSize: '1rem' }} />
            Sign Out
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header className="mobile-header" style={{ padding: '12px 16px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-subtle)', alignItems: 'center', gap: 12 }}>
          <button onClick={() => setSidebarOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-heading)', padding: 4 }}>
            <i className="bi bi-list" style={{ fontSize: '1.4rem' }} />
          </button>
          <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-heading)' }}>HostelHub Admin</span>
          <div style={{ marginLeft: 'auto' }}><ThemeToggle showLabel={false} /></div>
        </header>
        <main style={{ flex: 1, overflowY: 'auto', padding: '24px', scrollbarWidth: 'none' }}>
          {children}
        </main>
      </div>
      <Toast />
      <style>{`
        .mobile-header { display: none !important; }
        @media (max-width: 768px) {
          .mobile-header { display: flex !important; }
          aside { position: fixed !important; transform: translateX(${sidebarOpen ? '0' : '-100%'}); }
        }
      `}</style>
    </div>
  );
}
