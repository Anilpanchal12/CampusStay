import { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { studentService } from '../../services/studentService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';
import { formatDate } from '../../utils/helpers';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'All'];
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const RATINGS = [5,4,3,2,1];
const RATING_LABELS = ['','Terrible','Poor','Average','Good','Excellent'];

export default function StudentMess({ data, loading, refetch }) {
  const [skipForm, setSkipForm] = useState({ date: '', meal_type: 'Breakfast' });
  const [specialForm, setSpecialForm] = useState({ date: '', desc: '' });
  const [feedbackForm, setFeedbackForm] = useState({ rating: '5', comments: '' });
  const [submitting, setSubmitting] = useState({});
  const { success, error } = useNotification();

  const submit = async (type, fn, reset) => {
    setSubmitting(p => ({ ...p, [type]: true }));
    try {
      const res = await fn();
      success(res.message || 'Submitted successfully!');
      reset();
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Failed to submit'); }
    finally { setSubmitting(p => ({ ...p, [type]: false })); }
  };

  return (
    <div className="animate-section">
      <PageTitle title="Mess & Dining" />
      <div className="section-header">
        <div>
          <h1 className="section-title">Mess & Dining</h1>
          <p className="section-subtitle">View menu, skip meals, and request special dietary needs.</p>
        </div>
      </div>

      {/* Special Meals Announcement */}
      {data?.global_special_meals?.length > 0 && (
        <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: 20 }}>
          <h4 style={{ color: 'var(--color-success)', fontWeight: 700, marginBottom: 8 }}>
            <i className="bi bi-star-fill" style={{ marginRight: 6 }} />Approved Special Meals (Upcoming)
          </h4>
          <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--text-body)', fontSize: '0.875rem', lineHeight: 1.8 }}>
            {data.global_special_meals.map((m, i) => (
              <li key={i}><strong>{formatDate(m.date)}:</strong> {m.desc} <span style={{ color: 'var(--text-muted)' }}>(by {m.student_name})</span></li>
            ))}
          </ul>
        </div>
      )}

      {/* Weekly Menu */}
      <div className="card-solid" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Weekly Mess Menu</h3>
        <div className="table-wrapper">
          <table className="table-custom">
            <thead><tr><th>Day</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th></tr></thead>
            <tbody>
              {(data?.mess_menu || []).map((m, i) => (
                <tr key={i}><td style={{ fontWeight: 600 }}>{m.day}</td><td>{m.breakfast || '-'}</td><td>{m.lunch || '-'}</td><td>{m.dinner || '-'}</td></tr>
              ))}
              {!data?.mess_menu?.length && <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>Menu not set yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {/* Skip + Special */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 20 }}>
        {/* Skip Meal */}
        <div className="card-solid" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 4, fontSize: '1rem' }}>Skip a Meal</h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--color-danger)', marginBottom: 14 }}>Skipping deducts ₹50 per meal or ₹150 for All.</p>
          <form onSubmit={e => { e.preventDefault(); submit('skip', () => studentService.skipMeal(skipForm), () => setSkipForm({ date: '', meal_type: 'Breakfast' })); }}>
            <div className="form-field">
              <label className="form-label">Date *</label>
              <input type="date" className="form-control-custom" value={skipForm.date} required
                onChange={e => setSkipForm(p => ({ ...p, date: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Meal</label>
              <select className="form-control-custom" value={skipForm.meal_type}
                onChange={e => setSkipForm(p => ({ ...p, meal_type: e.target.value }))}>
                {MEAL_TYPES.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <button type="submit" className="btn-warning-custom" disabled={submitting.skip}>
              {submitting.skip ? 'Recording...' : <><i className="bi bi-x-circle" /> Record Skip</>}
            </button>
          </form>
          <h4 style={{ marginTop: 16, fontWeight: 700, fontSize: '0.875rem', marginBottom: 8 }}>My Skips</h4>
          <DataTable columns={[
            { label: 'Date', key: 'date', render: v => formatDate(v) },
            { label: 'Meal', key: 'meal' },
            { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> }
          ]} data={data?.meal_skips || []} loading={loading && !data} emptyMessage="No skips recorded." />
        </div>

        {/* Special Meal */}
        <div className="card-solid" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 4, fontSize: '1rem' }}>Request Special Meal</h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 14 }}>For illness, fasting, or dietary needs.</p>
          <form onSubmit={e => { e.preventDefault(); submit('special', () => studentService.requestSpecialMeal(specialForm), () => setSpecialForm({ date: '', desc: '' })); }}>
            <div className="form-field">
              <label className="form-label">Date *</label>
              <input type="date" className="form-control-custom" value={specialForm.date} required
                onChange={e => setSpecialForm(p => ({ ...p, date: e.target.value }))} />
            </div>
            <div className="form-field">
              <label className="form-label">Description *</label>
              <input type="text" className="form-control-custom" placeholder="e.g. Plain Khichdi, Fruit Diet..." value={specialForm.desc} required
                onChange={e => setSpecialForm(p => ({ ...p, desc: e.target.value }))} />
            </div>
            <button type="submit" className="btn-primary-custom" disabled={submitting.special}>
              {submitting.special ? 'Submitting...' : <><i className="bi bi-send-fill" /> Request Meal</>}
            </button>
          </form>
          <h4 style={{ marginTop: 16, fontWeight: 700, fontSize: '0.875rem', marginBottom: 8 }}>My Requests</h4>
          <DataTable columns={[
            { label: 'Date', key: 'date', render: v => formatDate(v) },
            { label: 'Description', key: 'desc' },
            { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> }
          ]} data={data?.special_meals || []} loading={loading && !data} emptyMessage="No requests yet." />
        </div>
      </div>

      {/* Food Feedback */}
      <div className="card-solid" style={{ padding: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Food Quality Feedback</h3>
        <form onSubmit={e => { e.preventDefault(); submit('feedback', () => studentService.submitFeedback(feedbackForm), () => setFeedbackForm({ rating: '5', comments: '' })); }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
            <div className="form-field">
              <label className="form-label">Rating</label>
              <select className="form-control-custom" value={feedbackForm.rating}
                onChange={e => setFeedbackForm(p => ({ ...p, rating: e.target.value }))}>
                {RATINGS.map(r => <option key={r} value={r}>{'⭐'.repeat(r)} ({RATING_LABELS[r]})</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Comments *</label>
              <textarea className="form-control-custom" rows={2} placeholder="Share your experience..." value={feedbackForm.comments} required
                onChange={e => setFeedbackForm(p => ({ ...p, comments: e.target.value }))} />
            </div>
          </div>
          <button type="submit" className="btn-success-custom" disabled={submitting.feedback}>
            {submitting.feedback ? 'Submitting...' : <><i className="bi bi-star-fill" /> Submit Feedback</>}
          </button>
        </form>
      </div>
    </div>
  );
}
