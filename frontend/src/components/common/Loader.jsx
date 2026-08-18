export default function Loader({ fullPage = false, text = 'Loading...' }) {
  if (fullPage) {
    return (
      <div style={{
        position: 'fixed', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)',
        zIndex: 9999, gap: 16
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          border: '3px solid var(--border-default)',
          borderTopColor: 'var(--color-primary)',
          animation: 'spin 0.7s linear infinite'
        }} />
        <p style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.875rem' }}>{text}</p>
      </div>
    );
  }
  return (
    <div className="page-loader">
      <div className="spinner" />
      <p style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.875rem' }}>{text}</p>
    </div>
  );
}
