import Modal from './Modal';

export default function ConfirmModal({ isOpen, onClose, onConfirm, title = 'Confirm Action', message, confirmText = 'Confirm', confirmVariant = 'danger', loading = false }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button onClick={onClose} disabled={loading} className="btn-ghost" style={{ padding: '9px 20px' }}>Cancel</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={confirmVariant === 'danger' ? 'btn-danger-custom' : 'btn-primary-custom'}
          >
            {loading && <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />}
            {loading ? 'Processing...' : confirmText}
          </button>
        </>
      }
    >
      <p style={{ color: 'var(--text-body)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{message}</p>
    </Modal>
  );
}
