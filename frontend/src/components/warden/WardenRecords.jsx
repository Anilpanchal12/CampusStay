import { useState } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { wardenService } from '../../services/wardenService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';
import { formatDate, formatCurrency, generatePrintWindow, formatDateTime } from '../../utils/helpers';

const TABS = [
  { id: 'students', label: 'Students' },
  { id: 'fees', label: 'Fees' },
  { id: 'leaves', label: 'Leaves' },
  { id: 'complaints', label: 'Complaints' },
  { id: 'room_requests', label: 'Room Requests' },
  { id: 'exit_requests', label: 'Exit Requests' },
];

export default function WardenRecords({ data, loading, refetch }) {
  const [activeTab, setActiveTab] = useState('students');
  const { success, error } = useNotification();

  const handleApproveExit = async (reqId) => {
    try {
      await wardenService.approveExit(reqId);
      success('Exit approved and student profile deleted.');
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Failed'); }
  };

  const handleExportAll = () => {
    const students = data?.students || [];
    students.forEach(s => {
      const studentFees = (data?.fees || []).filter(f => f.student_id === s.id);
      const studentLeaves = (data?.leaves || []).filter(l => l.student_id === s.id);
      generatePrintWindow({ profile: s, fees: studentFees, leaves: studentLeaves });
    });
  };

  return (
    <div className="animate-section">
      <PageTitle title="Records" />
      <div className="section-header">
        <h1 className="section-title">All Records</h1>
        <button className="btn-primary-custom" onClick={handleExportAll}><i className="bi bi-printer-fill" /> Export All</button>
      </div>

      <div className="tabs-segmented" style={{ marginBottom: 20, flexWrap: 'wrap' }}>
        {TABS.map(tab => (
          <button key={tab.id} className={`tab-item ${activeTab === tab.id ? 'active' : ''}`} style={{ flexShrink: 0 }}
            onClick={() => setActiveTab(tab.id)}>{tab.label}</button>
        ))}
      </div>

      {activeTab === 'students' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Name', key: 'name' }, { label: 'Roll No', key: 'roll_no' },
              { label: 'Email', key: 'email' }, { label: 'Phone', key: 'phone' },
              { label: 'Room', key: 'room', render: (_, row) => { const bed = data?.all_beds?.find(b => b.student === row.name); return bed ? `${bed.room} (Bed ${bed.bed})` : '-'; } }, 
              { label: 'Status', key: 'is_active', render: v => <StatusBadge status={v ? 'Active' : 'Deactivated'} /> },
            ]}
            data={data?.students || []} loading={loading && !data} emptyMessage="No students found."
          />
        </div>
      )}

      {activeTab === 'fees' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Student', key: 'student' }, { label: 'Type', key: 'type' },
              { label: 'Month', key: 'month' }, { label: 'Amount', key: 'amount', render: v => formatCurrency(v) },
              { label: 'Sent At', key: 'created_at', render: v => formatDateTime(v) },
              { label: 'Paid At', key: 'updated_at', render: (v, row) => row.status === 'Paid' ? formatDateTime(v) : '-' },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.fees || []} loading={loading && !data} emptyMessage="No fees."
          />
        </div>
      )}

      {activeTab === 'leaves' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Student', key: 'student' }, { label: 'Dates', key: 'dates', render: v => formatDate(v) },
              { label: 'Reason', key: 'reason' }, 
              { label: 'Requested At', key: 'created_at', render: v => formatDateTime(v) },
              { label: 'Action At', key: 'updated_at', render: (v, row) => row.status !== 'Pending' ? formatDateTime(v) : '-' },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.all_leaves || []} loading={loading && !data} emptyMessage="No leaves."
          />
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Student', key: 'student' }, { label: 'Category', key: 'category' },
              { label: 'Desc', key: 'desc' }, 
              { label: 'Submitted At', key: 'created_at', render: v => formatDateTime(v) },
              { label: 'Resolved At', key: 'updated_at', render: (v, row) => row.status === 'Resolved' ? formatDateTime(v) : '-' },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.all_complaints || []} loading={loading && !data} emptyMessage="No complaints."
          />
        </div>
      )}

      {activeTab === 'room_requests' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Student', key: 'student' }, { label: 'Type', key: 'req_type' },
              { label: 'Preference', key: 'pref' }, { label: 'Reason', key: 'reason' },
              { label: 'Requested At', key: 'created_at', render: v => formatDateTime(v) },
              { label: 'Action At', key: 'updated_at', render: (v, row) => row.status !== 'Pending' ? formatDateTime(v) : '-' },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.all_room_requests || []} loading={loading && !data} emptyMessage="No room requests."
          />
        </div>
      )}

      {activeTab === 'exit_requests' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Student', key: 'student' },
              { label: 'Requested At', key: 'created_at', render: v => formatDateTime(v) },
              { label: 'Action At', key: 'updated_at', render: (v, row) => row.status !== 'Pending' ? formatDateTime(v) : '-' },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.exit_requests || []} loading={loading && !data} emptyMessage="No exit requests."
            renderActions={row => row.status === 'Pending' ? (
              <button className="btn-danger-custom" style={{ padding: '5px 12px', fontSize: '0.75rem' }} onClick={() => handleApproveExit(row.id)}>
                Approve & Delete
              </button>
            ) : null}
          />
        </div>
      )}
    </div>
  );
}
