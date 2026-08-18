import { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { studentService } from '../../services/studentService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';
import { formatDate } from '../../utils/helpers';

export default function StudentLeaves({ data, loading, refetch }) {
  const [form, setForm] = useState({ start: '', end: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);
  const { success, error } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.start || !form.end || !form.reason) { error('All fields are required'); return; }
    setSubmitting(true);
    try {
      const res = await studentService.requestLeave(form);
      success(res.message || 'Leave request submitted!');
      setForm({ start: '', end: '', reason: '' });
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Failed to submit'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="animate-section">
      <PageTitle title="Hostel Leave" />
      <div className="section-header">
        <h1 className="section-title">Request Hostel Leave</h1>
        <p className="section-subtitle">Leaves are automatically paused for mess charges when approved.</p>
      </div>

      <div className="card-solid" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>New Leave Request</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            <div className="form-field">
              <label className="form-label">From *</label>
              <input type="date" className="form-control-custom" value={form.start} required onChange={e => setForm(p => ({ ...p, start: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Return On *</label>
              <input type="date" className="form-control-custom" value={form.end} required onChange={e => setForm(p => ({ ...p, end: e.target.value }))} />
            </div>
          </div>
          <div className="form-field">
            <label className="form-label">Reason *</label>
            <textarea className="form-control-custom" rows={3} placeholder="State the purpose of your leave..." value={form.reason} required onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} />
          </div>
          <button type="submit" className="btn-primary-custom" disabled={submitting}>
            {submitting ? 'Submitting...' : <><i className="bi bi-send-fill" /> Request Leave</>}
          </button>
        </form>
      </div>

      <div className="card-solid" style={{ padding: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Leave History</h3>
        <DataTable
          columns={[
            { label: 'Dates', key: 'dates', render: v => formatDate(v) },
            { label: 'Reason', key: 'reason' },
            { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
          ]}
          data={data?.leaves || []}
          loading={loading && !data}
          emptyMessage="No leave requests yet."
          emptyIcon="📅"
        />
      </div>
    </div>
  );
}
