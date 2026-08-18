import { Link } from 'react-router-dom';
import PageTitle from '../components/common/PageTitle';

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, padding: 24, textAlign: 'center' }}>
      <PageTitle title="404 Not Found" />
      <div style={{ fontSize: '5rem', lineHeight: 1 }}>404</div>
      <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.5px' }}>Page not found</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: 360 }}>The page you're looking for doesn't exist or has been moved.</p>
      <Link to="/" className="btn-primary-custom" style={{ padding: '11px 28px' }}>
        <i className="bi bi-house-fill" /> Go Home
      </Link>
    </div>
  );
}
