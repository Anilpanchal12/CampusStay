import { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { studentService } from '../../services/studentService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';
import { formatDate } from '../../utils/helpers';

const ROOM_TYPES = ['Single Room', 'Double Sharing', 'Triple Sharing'];

export default function StudentRoom({ data, loading, refetch }) {
  const [form, setForm] = useState({ pref_room_type: 'Single Room', reason: '' });
  const [submitting, setSubmitting] = useState(false);
  const { success, error } = useNotification();

  const hasBed = data?.profile?.has_bed;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await studentService.requestRoom(form);
      success(res.message || 'Room request submitted!');
      setForm({ pref_room_type: 'Single Room', reason: '' });
      refetch();
    } catch (err) {
      error(err?.response?.data?.error || 'Failed to submit request');
    } finally { setSubmitting(false); }
  };

  const columns = [
    { label: 'Type', key: 'req_type' },
    { label: 'Preference', key: 'pref' },
    { label: 'Reason', key: 'reason' },
    { label: 'Status', key: 'status', render: (v) => <StatusBadge status={v} /> },
  ];

  return (
    <div className="animate-section">
      <PageTitle title="Room Details" />
      <div className="section-header">
        <div>
          <h1 className="section-title">{hasBed ? 'Request Room Change' : 'Apply for Room'}</h1>
          <p className="section-subtitle">{hasBed ? `Current room: ${data?.profile?.room}` : 'You are not currently assigned to a room.'}</p>
        </div>
      </div>

      <div className="card-solid" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Submit Room Request</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="room-pref">Room Type Preference</label>
            <select id="room-pref" className="form-control-custom" value={form.pref_room_type}
              onChange={e => setForm(p => ({ ...p, pref_room_type: e.target.value }))}>
              {ROOM_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="room-reason">Reason (optional)</label>
            <textarea id="room-reason" className="form-control-custom" rows={3} placeholder="Explain your preference..."
              value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} />
          </div>
          <button type="submit" className="btn-primary-custom" disabled={submitting}>
            {submitting ? 'Submitting...' : <><i className="bi bi-send-fill" /> Submit Request</>}
          </button>
        </form>
      </div>

      <div className="card-solid" style={{ padding: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Request History</h3>
        <DataTable
          columns={columns}
          data={data?.room_requests || []}
          loading={loading && !data}
          emptyMessage="No room requests yet."
          emptyIcon="🏠"
        />
      </div>
    </div>
  );
}
