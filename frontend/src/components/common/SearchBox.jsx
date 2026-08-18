export default function SearchBox({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`d-flex items-center gap-2 ${className}`} style={{ position: 'relative' }}>
      <i className="bi bi-search" style={{
        position: 'absolute', left: 12, color: 'var(--text-muted)', fontSize: '0.9rem', pointerEvents: 'none'
      }} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="form-control-custom"
        style={{ paddingLeft: 36 }}
        aria-label={placeholder}
      />
    </div>
  );
}
