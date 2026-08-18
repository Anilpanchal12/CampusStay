import { useEffect, useRef } from 'react';

export default function Modal({ isOpen, onClose, title, children, footer, size = 'md' }) {
  const backdropRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidth = { sm: '380px', md: '480px', lg: '640px', xl: '800px' }[size] || '480px';

  return (
    <div
      ref={backdropRef}
      className="modal-backdrop-custom"
      onClick={(e) => { if (e.target === backdropRef.current) onClose(); }}
      role="dialog" aria-modal="true" aria-labelledby="modal-title"
    >
      <div className="modal-box" style={{ maxWidth }}>
        <div className="modal-header">
          <h5 id="modal-title" style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-heading)' }}>
            {title}
          </h5>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }} aria-label="Close">
            <i className="bi bi-x-lg" style={{ fontSize: '1rem' }} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
