export default function AuthLayout({ children }) {
  return (
    <div style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflow: 'hidden' }}>
      <div className="bg-blob-container">
        <div className="bg-blob bg-blob-1" />
        <div className="bg-blob bg-blob-2" />
      </div>
      <div style={{ position: 'relative', zIndex: 10, width: '100%', maxWidth: '460px' }}>
        {children}
      </div>
    </div>
  );
}
