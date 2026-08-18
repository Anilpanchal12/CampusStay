import { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { studentService } from '../../services/studentService';
import StatusBadge from '../common/StatusBadge';
import ConfirmModal from '../common/ConfirmModal';
import PageTitle from '../common/PageTitle';
import Loader from '../common/Loader';
import { formatCurrency } from '../../utils/helpers';

export default function StudentFees({ data, loading, refetch }) {
  const [confirmId, setConfirmId] = useState(null);
  const [paying, setPaying] = useState(false);
  const { success, error } = useNotification();

  const handlePay = async () => {
    setPaying(true);
    try {
      await studentService.payFee(confirmId);
      success('Payment recorded!');
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Payment failed'); }
    finally { setPaying(false); setConfirmId(null); }
  };

  if (loading && !data) return <Loader />;

  const fees = data?.fees || [];
  const pendingFees = fees.filter(f => f.status === 'Pending');
  const totalPending = pendingFees.reduce((s, f) => s + Number(f.amount), 0);

  return (
    <div className="animate-section">
      <PageTitle title="My Fees" />
      <div className="section-header">
        <h1 className="section-title">My Dues</h1>
      </div>

      {totalPending > 0 && (
        <div style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <p style={{ color: 'var(--color-danger)', fontWeight: 700, fontSize: '0.875rem' }}>
              <i className="bi bi-exclamation-triangle-fill" style={{ marginRight: 6 }} />
              You have {pendingFees.length} pending payment{pendingFees.length > 1 ? 's' : ''}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 2 }}>Total due: {formatCurrency(totalPending)}</p>
          </div>
        </div>
      )}

      <div className="card-solid" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrapper">
          <table className="table-custom">
            <thead><tr><th>Type</th><th>Month</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {fees.map(f => (
                <tr key={f.id}>
                  <td style={{ fontWeight: 600 }}>{f.type}</td>
                  <td>{f.month}</td>
                  <td style={{ fontWeight: 700, color: 'var(--text-heading)' }}>{formatCurrency(f.amount)}</td>
                  <td><StatusBadge status={f.status} /></td>
                  <td>
                    {f.status === 'Pending' ? (
                      <button className="btn-success-custom" style={{ padding: '6px 14px', fontSize: '0.78rem' }} onClick={() => setConfirmId(f.id)}>
                        <i className="bi bi-check-circle" /> Pay Now
                      </button>
                    ) : '—'}
                  </td>
                </tr>
              ))}
              {!fees.length && <tr><td colSpan={5} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>No fee records found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={handlePay}
        title="Confirm Payment"
        message="Are you sure you want to mark this fee as paid?"
        confirmText="Pay Now"
        confirmVariant="success"
        loading={paying}
      />
    </div>
  );
}
