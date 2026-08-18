import { useState, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import AuthLayout from '../layouts/AuthLayout';
import PageTitle from '../components/common/PageTitle';
import { validateLoginForm, getPasswordStrength } from '../utils/validators';
import { COMPLAINT_CATEGORIES, GENDERS, ROOM_PREFERENCES } from '../utils/constants';

export default function Login() {
  const [tab, setTab] = useState('login');
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [loginErrors, setLoginErrors] = useState({});
  const [regData, setRegData] = useState({ student_id_num: '', name: '', course: '', phone: '', guardian_name: '', guardian_phone: '', email: '', gender: 'Male', password: '', confirmPassword: '' });
  const [regErrors, setRegErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const { login } = useAuth();
  const { success, error } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || null;

  const handleLogin = useCallback(async (e) => {
    e.preventDefault();
    const errors = validateLoginForm(loginData);
    if (Object.keys(errors).length) { setLoginErrors(errors); return; }
    setLoginErrors({});
    setLoading(true);
    try {
      const data = await login(loginData.email, loginData.password);
      success('Welcome back!');
      const redirect = from || (data.role === 'warden' ? '/warden/dashboard' : '/student/dashboard');
      navigate(redirect, { replace: true });
    } catch (err) {
      error(err?.response?.data?.error || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  }, [loginData, login, navigate, from, success, error]);

  const handleRegister = useCallback(async (e) => {
    e.preventDefault();
    // Inline validation
    const errors = {};
    if (!regData.student_id_num) errors.student_id_num = 'Roll number is required';
    if (!regData.name) errors.name = 'Full name is required';
    if (!regData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regData.email)) errors.email = 'Valid email required';
    if (!regData.phone || regData.phone.replace(/\D/g,'').length < 7) errors.phone = 'Valid phone required';
    if (!regData.password || regData.password.length < 8) errors.password = 'Min 8 characters';
    if (regData.password !== regData.confirmPassword) errors.confirmPassword = 'Passwords do not match';
    if (Object.keys(errors).length) { setRegErrors(errors); return; }
    setRegErrors({});
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = regData;
      const res = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await res.json();
      if (res.ok) {
        success('Registration successful! Please login.');
        setTab('login');
        setRegData({ student_id_num: '', name: '', course: '', phone: '', guardian_name: '', guardian_phone: '', email: '', gender: 'Male', password: '', confirmPassword: '' });
      } else {
        error(result.error || 'Registration failed');
      }
    } catch { error('Cannot connect to server.'); }
    finally { setLoading(false); }
  }, [regData, success, error]);

  const passStrength = getPasswordStrength(tab === 'register' ? regData.password : '');
  const strengthColors = ['#e2e8f0','#ef4444','#f97316','#eab308','#22c55e','#10b981'];

  return (
    <AuthLayout>
      <PageTitle title="Login" />
      <div className="card-glass" style={{ padding: '40px', borderRadius: '24px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #4338ca, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', margin: '0 auto 12px' }}>
            🏛
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-heading)', letterSpacing: '-0.5px' }}>HostelHub</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: 4 }}>
            {tab === 'login' ? 'Sign in to continue' : 'Create your account'}
          </p>
        </div>

        {/* Tabs */}
        <div className="tabs-segmented" style={{ marginBottom: 24 }}>
          <button className={`tab-item ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Sign In</button>
          <button className={`tab-item ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Register</button>
        </div>

        {/* Login Form */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email" type="email" className={`form-control-custom ${loginErrors.email ? 'is-invalid' : ''}`}
                placeholder="name@example.com" value={loginData.email}
                onChange={e => setLoginData(p => ({ ...p, email: e.target.value }))}
                autoComplete="email" required
              />
              {loginErrors.email && <span className="form-error"><i className="bi bi-x-circle" />{loginErrors.email}</span>}
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password" type={showPass ? 'text' : 'password'}
                  className={`form-control-custom ${loginErrors.password ? 'is-invalid' : ''}`}
                  placeholder="••••••••" value={loginData.password}
                  onChange={e => setLoginData(p => ({ ...p, password: e.target.value }))}
                  autoComplete="current-password" required
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                  aria-label="Toggle password visibility"
                >
                  <i className={`bi bi-eye${showPass ? '-slash' : ''}`} />
                </button>
              </div>
              {loginErrors.password && <span className="form-error"><i className="bi bi-x-circle" />{loginErrors.password}</span>}
            </div>
            <div style={{ textAlign: 'right', marginBottom: 16, marginTop: -8 }}>
              <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>Forgot password?</Link>
            </div>
            <button type="submit" className="btn-primary-custom" style={{ width: '100%', padding: '13px' }} disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Signing in...</> : 'Sign In'}
            </button>
            <div style={{ marginTop: 20, padding: '14px', background: 'rgba(67,56,202,0.04)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(67,56,202,0.08)', textAlign: 'center' }}>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                <strong style={{ color: 'var(--text-heading)' }}>Demo:</strong> warden@hostel.com · warden123A
              </p>
            </div>
          </form>
        )}

        {/* Register Form */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} noValidate style={{ maxHeight: '55vh', overflowY: 'auto', paddingRight: 4 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-roll">Roll Number *</label>
                <input id="reg-roll" className={`form-control-custom ${regErrors.student_id_num ? 'is-invalid' : ''}`}
                  placeholder="2026CS10" value={regData.student_id_num}
                  onChange={e => setRegData(p => ({ ...p, student_id_num: e.target.value }))} />
                {regErrors.student_id_num && <span className="form-error">{regErrors.student_id_num}</span>}
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-name">Full Name *</label>
                <input id="reg-name" className={`form-control-custom ${regErrors.name ? 'is-invalid' : ''}`}
                  placeholder="John Doe" value={regData.name}
                  onChange={e => setRegData(p => ({ ...p, name: e.target.value }))} />
                {regErrors.name && <span className="form-error">{regErrors.name}</span>}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-course">Course</label>
                <input id="reg-course" className="form-control-custom" placeholder="Computer Science"
                  value={regData.course} onChange={e => setRegData(p => ({ ...p, course: e.target.value }))} />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-phone">Phone *</label>
                <input id="reg-phone" type="tel" className={`form-control-custom ${regErrors.phone ? 'is-invalid' : ''}`}
                  placeholder="+91 98765 43210" value={regData.phone}
                  onChange={e => setRegData(p => ({ ...p, phone: e.target.value }))} />
                {regErrors.phone && <span className="form-error">{regErrors.phone}</span>}
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-gname">Guardian Name</label>
                <input id="reg-gname" className="form-control-custom" placeholder="Jane Doe"
                  value={regData.guardian_name} onChange={e => setRegData(p => ({ ...p, guardian_name: e.target.value }))} />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-gphone">Guardian Phone</label>
                <input id="reg-gphone" type="tel" className="form-control-custom" placeholder="+91 98765 43211"
                  value={regData.guardian_phone} onChange={e => setRegData(p => ({ ...p, guardian_phone: e.target.value }))} />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-email">Email *</label>
                <input id="reg-email" type="email" className={`form-control-custom ${regErrors.email ? 'is-invalid' : ''}`}
                  placeholder="john@example.com" value={regData.email}
                  onChange={e => setRegData(p => ({ ...p, email: e.target.value }))} />
                {regErrors.email && <span className="form-error">{regErrors.email}</span>}
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="reg-gender">Gender</label>
                <select id="reg-gender" className="form-control-custom" value={regData.gender}
                  onChange={e => setRegData(p => ({ ...p, gender: e.target.value }))}>
                  <option>Male</option>
                  <option>Female</option>
                </select>
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="reg-pass">Password *</label>
              <input id="reg-pass" type="password" className={`form-control-custom ${regErrors.password ? 'is-invalid' : ''}`}
                placeholder="Min 8 characters" value={regData.password}
                onChange={e => setRegData(p => ({ ...p, password: e.target.value }))} />
              {regData.password && (
                <div className="password-strength">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="strength-bar" style={{ background: i < passStrength.score ? passStrength.color : undefined }} />
                  ))}
                  <span className="strength-text" style={{ color: passStrength.color }}>{passStrength.label}</span>
                </div>
              )}
              {regErrors.password && <span className="form-error">{regErrors.password}</span>}
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="reg-cpass">Confirm Password *</label>
              <input id="reg-cpass" type="password" className={`form-control-custom ${regErrors.confirmPassword ? 'is-invalid' : ''}`}
                placeholder="Repeat password" value={regData.confirmPassword}
                onChange={e => setRegData(p => ({ ...p, confirmPassword: e.target.value }))} />
              {regErrors.confirmPassword && <span className="form-error">{regErrors.confirmPassword}</span>}
            </div>
            <button type="submit" className="btn-primary-custom" style={{ width: '100%', padding: '13px', marginTop: 4 }} disabled={loading}>
              {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Creating Account...</> : 'Create Account'}
            </button>
          </form>
        )}
      </div>
    </AuthLayout>
  );
}
