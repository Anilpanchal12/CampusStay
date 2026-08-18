import { useState } from 'react';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';
import { formatDate, formatCurrency } from '../../utils/helpers';

const TABS = [
  { id: 'rooms', label: 'Room Requests', icon: 'bi-building' },
  { id: 'fees', label: 'Fees', icon: 'bi-credit-card' },
  { id: 'leaves', label: 'Leaves', icon: 'bi-calendar' },
  { id: 'complaints', label: 'Complaints', icon: 'bi-chat-dots' },
];

export default function StudentRecords({ data, loading }) {
  const [activeTab, setActiveTab] = useState('rooms');

  return (
    <div className="animate-section">
      <PageTitle title="My Records" />
      <div className="section-header">
        <h1 className="section-title">Complete Records</h1>
      </div>

      <div className="tabs-segmented" style={{ marginBottom: 20 }}>
        {TABS.map(tab => (
          <button key={tab.id} className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}>
            <i className={`bi ${tab.icon}`} style={{ marginRight: 6 }} />{tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'rooms' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Type', key: 'req_type' },
              { label: 'Preference', key: 'pref' },
              { label: 'Reason', key: 'reason' },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.room_requests || []}
            loading={loading && !data}
            emptyMessage="No room requests."
          />
        </div>
      )}

      {activeTab === 'fees' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Type', key: 'type' },
              { label: 'Month', key: 'month' },
              { label: 'Amount', key: 'amount', render: v => formatCurrency(v) },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.fees || []}
            loading={loading && !data}
            emptyMessage="No fee records."
          />
        </div>
      )}

      {activeTab === 'leaves' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Dates', key: 'dates', render: v => formatDate(v) },
              { label: 'Reason', key: 'reason' },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.leaves || []}
            loading={loading && !data}
            emptyMessage="No leave records."
          />
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="card-solid" style={{ padding: 24 }}>
          <DataTable
            columns={[
              { label: 'Category', key: 'category' },
              { label: 'Description', key: 'desc' },
              { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
            ]}
            data={data?.complaints || []}
            loading={loading && !data}
            emptyMessage="No complaints."
          />
        </div>
      )}
    </div>
  );
}
