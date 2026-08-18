import { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { wardenService } from '../../services/wardenService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';
import { formatCurrency } from '../../utils/helpers';

const FEE_TYPES = ['Room Rent', 'Mess Fee', 'Penalty'];

/** Returns YYYY-MM for the previous calendar month */
function getPreviousMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-indexed
  if (month === 0) return `${year - 1}-12`;
  return `${year}-${String(month).padStart(2, '0')}`;
}

export default function WardenFees({ data, loading, refetch }) {
  const [form, setForm] = useState({ student_id: '', type: 'Room Rent', amount: '', month: '' });
  const [autoMonth, setAutoMonth] = useState(getPreviousMonth());
  const [autoLoading, setAutoLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { success, error } = useNotification();

  const students = (data?.students || []).filter(s => s.is_active);
  const fees = data?.fees || [];

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.student_id || !form.amount || !form.month) { error('All fields required'); return; }
    setSubmitting(true);
    try {
      const res = await wardenService.generateFee(form);
      success(res.message || 'Fee generated!');
      setForm({ student_id: '', type: 'Room Rent', amount: '', month: '' });
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleAutoGenerate = async () => {
    if (!autoMonth) { error('Please select a billing month'); return; }
    // Confirmation to prevent accidental double-generation
    const confirmed = window.confirm(
      `Auto-generate fees for ${autoMonth}?\n\nThis will create Room Rent and Mess Fee records for all currently occupied beds. Already-generated fees will be skipped safely.`
    );
    if (!confirmed) return;
    setAutoLoading(true);
    try {
      const res = await wardenService.autoGenerateFees(autoMonth);
      success(res.message || 'Fees auto-generated!');
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Failed'); }
    finally { setAutoLoading(false); }
  };

  return (
    <div className="animate-section">
      <PageTitle title="Fees" />
      <div className="section-header">
        <h1 className="section-title">Fee Management</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Billing Month:</label>
          <input
            type="month"
            className="form-control-custom"
            value={autoMonth}
            onChange={e => setAutoMonth(e.target.value)}
            style={{ width: 'auto', minWidth: 140 }}
          />
          <button className="btn-success-custom" onClick={handleAutoGenerate} disabled={autoLoading}>
            <i className="bi bi-magic" /> {autoLoading ? 'Generating...' : 'Auto-Generate Fees'}
          </button>
        </div>
      </div>

      <div className="card-solid" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Generate New Fee</h3>
        <form onSubmit={handleGenerate}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            <div className="form-field">
              <label className="form-label">Student *</label>
              <select className="form-control-custom" value={form.student_id} required onChange={e => setForm(p => ({ ...p, student_id: e.target.value }))}>
                <option value="">-- Select --</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Fee Type</label>
              <select className="form-control-custom" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                {FEE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Amount *</label>
              <input type="number" className="form-control-custom" placeholder="e.g. 3500" value={form.amount} required min="1"
                onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Month *</label>
              <input type="month" className="form-control-custom" value={form.month} required
                onChange={e => setForm(p => ({ ...p, month: e.target.value }))} />
            </div>
          </div>
          <button type="submit" className="btn-primary-custom" disabled={submitting}>
            {submitting ? 'Generating...' : <><i className="bi bi-plus-circle" /> Generate Fee</>}
          </button>
        </form>
      </div>

      <div className="card-solid" style={{ padding: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>All Fees ({fees.length})</h3>
        <DataTable
          columns={[
            { label: 'Student', key: 'student' },
            { label: 'Type', key: 'type' },
            { label: 'Month', key: 'month' },
            { label: 'Amount', key: 'amount', render: v => formatCurrency(v) },
            { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
          ]}
          data={fees}
          loading={loading && !data}
          emptyMessage="No fees generated yet."
        />
      </div>
    </div>
  );
}
