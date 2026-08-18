import { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { studentService } from '../../services/studentService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';

const CATEGORIES = ['Electrical', 'Plumbing', 'Cleanliness', 'Internet', 'Security', 'Other'];

export default function StudentComplaints({ data, loading, refetch }) {
  const [form, setForm] = useState({ category: 'Electrical', desc: '' });
  const [submitting, setSubmitting] = useState(false);
  const { success, error } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.desc) { error('Description is required'); return; }
    setSubmitting(true);
    try {
      const res = await studentService.submitComplaint(form);
      success(res.message || 'Complaint submitted!');
      setForm({ category: 'Electrical', desc: '' });
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Failed to submit'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="animate-section">
      <PageTitle title="Complaints" />
      <div className="section-header">
        <h1 className="section-title">Raise a Complaint</h1>
      </div>

      <div className="card-solid" style={{ padding: 24, marginBottom: 20 }}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
            <div className="form-field">
              <label className="form-label">Category</label>
              <select className="form-control-custom" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Description *</label>
              <textarea className="form-control-custom" rows={3} placeholder="Describe your issue in detail..." value={form.desc} required
                onChange={e => setForm(p => ({ ...p, desc: e.target.value }))} />
            </div>
          </div>
          <button type="submit" className="btn-primary-custom" disabled={submitting}>
            {submitting ? 'Submitting...' : <><i className="bi bi-send-fill" /> Submit Complaint</>}
          </button>
        </form>
      </div>

      <div className="card-solid" style={{ padding: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>My Complaints</h3>
        <DataTable
          columns={[
            { label: 'Category', key: 'category' },
            { label: 'Description', key: 'desc' },
            { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
          ]}
          data={data?.complaints || []}
          loading={loading && !data}
          emptyMessage="No complaints filed yet."
          emptyIcon="🗣️"
        />
      </div>
    </div>
  );
}
