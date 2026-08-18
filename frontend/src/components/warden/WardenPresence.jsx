import StatusBadge from '../common/StatusBadge';
import PageTitle from '../common/PageTitle';
import SearchBox from '../common/SearchBox';
import { useState } from 'react';

export default function WardenPresence({ data, loading }) {
  const [search, setSearch] = useState('');
  const students = data?.presence || [];
  const present = students.filter(s => s.status === 'Present');
  const onLeave = students.filter(s => s.status === 'On Leave');

  const filtered = search
    ? students.filter(s => s.student?.toLowerCase().includes(search.toLowerCase()))
    : students;

  return (
    <div className="animate-section">
      <PageTitle title="Student Presence" />
      <div className="section-header">
        <h1 className="section-title">Student Presence Tracker</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 20 }}>
        {[
          { label: 'Present', count: present.length, color: '#10b981', icon: 'bi-geo-alt-fill' },
          { label: 'On Leave', count: onLeave.length, color: '#f59e0b', icon: 'bi-calendar-x-fill' },
          { label: 'Total', count: students.length, color: '#4338ca', icon: 'bi-people-fill' },
        ].map(stat => (
          <div key={stat.label} className="stat-card">
            <div className="stat-card-icon" style={{ background: `${stat.color}18` }}><i className={`bi ${stat.icon}`} style={{ color: stat.color, fontSize: '1.3rem' }} /></div>
            <div><div className="stat-card-value">{stat.count}</div><div className="stat-card-label">{stat.label}</div></div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: 16 }}><SearchBox value={search} onChange={setSearch} placeholder="Search students..." /></div>

      <div className="card-solid" style={{ overflow: 'hidden', padding: 0 }}>
        <div className="table-wrapper">
          <table className="table-custom">
            <thead><tr><th>Name</th><th>Roll No</th><th>Room</th><th>Status</th></tr></thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{s.student}</td>
                  <td>{s.student_id_num || '-'}</td>
                  <td>{s.room || '-'}</td>
                  <td><StatusBadge status={s.status || 'Present'} /></td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={4} style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>No students found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
