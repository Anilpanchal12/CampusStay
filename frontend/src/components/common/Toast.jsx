import { useNotification } from '../../context/NotificationContext';

const ICONS = {
  success: { icon: 'bi-check-circle-fill', color: '#10b981' },
  error: { icon: 'bi-x-circle-fill', color: '#ef4444' },
  warning: { icon: 'bi-exclamation-triangle-fill', color: '#f59e0b' },
  info: { icon: 'bi-info-circle-fill', color: '#3b82f6' },
};

export default function Toast() {
  const { toasts, removeToast } = useNotification();

  return (
    <div className="toast-container-custom">
      {toasts.map(toast => {
        const { icon, color } = ICONS[toast.type] || ICONS.info;
        return (
          <div key={toast.id} className="toast-item animate-scale-in">
            <i className={`bi ${icon}`} style={{ color, fontSize: '1.2rem', flexShrink: 0, marginTop: 2 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-heading)', marginBottom: 2 }}>
                {toast.title}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-body)', lineHeight: 1.4 }}>
                {toast.message}
              </div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0 0 0 4px', lineHeight: 1, flexShrink: 0 }}
              aria-label="Close"
            >
              <i className="bi bi-x" style={{ fontSize: '1rem' }} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
