import { useNotification } from '../../context/NotificationContext';
import { wardenService } from '../../services/wardenService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';
import { formatDate } from '../../utils/helpers';

export default function WardenLeaves({ data, loading, refetch }) {
  const { success, error } = useNotification();

  const handleAction = async (id, action) => {
    try {
      const res = await wardenService.takeAction('leave', id, action);
      success(res.message || `Leave ${action.toLowerCase()}d!`);
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Action failed'); }
  };

  const leaves = data?.leaves || [];

  return (
    <div className="animate-section">
      <PageTitle title="Leave Approvals" />
      <div className="section-header">
        <h1 className="section-title">Leave Approvals</h1>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <span className="badge-status badge-pending">{leaves.filter(l => l.status === 'Pending').length} Pending</span>
          <span className="badge-status badge-approved">{leaves.filter(l => l.status === 'Approved').length} Approved</span>
        </div>
      </div>

      <div className="card-solid" style={{ padding: 24 }}>
        <DataTable
          columns={[
            { label: 'Student', key: 'student_name' },
            { label: 'Dates', key: 'dates', render: v => formatDate(v) },
            { label: 'Reason', key: 'reason' },
            { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
          ]}
          data={leaves}
          loading={loading && !data}
          emptyMessage="No leave requests found."
          emptyIcon="📅"
          renderActions={row => row.status === 'Pending' ? (
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-success-custom" style={{ padding: '5px 10px', fontSize: '0.75rem' }} onClick={() => handleAction(row.id, 'Approved')}>
                <i className="bi bi-check" /> Approve
              </button>
              <button className="btn-danger-custom" style={{ padding: '5px 10px', fontSize: '0.75rem' }} onClick={() => handleAction(row.id, 'Rejected')}>
                <i className="bi bi-x" /> Reject
              </button>
            </div>
          ) : null}
        />
      </div>
    </div>
  );
}
