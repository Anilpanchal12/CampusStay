import { useNotification } from '../../context/NotificationContext';
import { wardenService } from '../../services/wardenService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';

export default function WardenComplaints({ data, loading, refetch }) {
  const { success, error } = useNotification();

  const handleAction = async (id, action) => {
    try {
      const res = await wardenService.takeAction('complaint', id, action);
      success(res.message || 'Complaint updated!');
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Action failed'); }
  };

  return (
    <div className="animate-section">
      <PageTitle title="Complaints" />
      <div className="section-header">
        <h1 className="section-title">Complaints</h1>
      </div>

      <div className="card-solid" style={{ padding: 24 }}>
        <DataTable
          columns={[
            { label: 'Student', key: 'student_name' },
            { label: 'Category', key: 'category' },
            { label: 'Description', key: 'desc' },
            { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
          ]}
          data={data?.complaints || []}
          loading={loading && !data}
          emptyMessage="No complaints found."
          emptyIcon="🗣️"
          renderActions={row => row.status === 'Open' ? (
            <button className="btn-success-custom" style={{ padding: '5px 10px', fontSize: '0.75rem' }} onClick={() => handleAction(row.id, 'Resolved')}>
              <i className="bi bi-check2-all" /> Resolve
            </button>
          ) : null}
        />
      </div>
    </div>
  );
}
