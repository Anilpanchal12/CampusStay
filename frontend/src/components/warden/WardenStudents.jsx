import { useState, useMemo } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { wardenService } from '../../services/wardenService';
import StatusBadge from '../common/StatusBadge';
import ConfirmModal from '../common/ConfirmModal';
import SearchBox from '../common/SearchBox';
import Modal from '../common/Modal';
import PageTitle from '../common/PageTitle';
import { getInitials, sortStudents } from '../../utils/helpers';

const SORT_MODES = [
  { value: 'name_asc', label: 'Name A-Z' },
  { value: 'name_desc', label: 'Name Z-A' },
  { value: 'roll_asc', label: 'Roll No ↑' },
  { value: 'roll_desc', label: 'Roll No ↓' },
];

export default function WardenStudents({ data, loading, refetch }) {
  const [search, setSearch] = useState('');
  const [sortMode, setSortMode] = useState('name_asc');
  const [filterStatus, setFilterStatus] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);
  const [actionModal, setActionModal] = useState(null); // { type, student }
  const [actionLoading, setActionLoading] = useState(false);
  const [editModal, setEditModal] = useState(null);
  const [editForm, setEditForm] = useState({});
  const { success, error } = useNotification();

  const students = useMemo(() => {
    const raw = data?.students || [];
    const beds = data?.all_beds || [];
    return raw.map(s => {
      const bed = beds.find(b => b.student === s.name);
      return {
        ...s,
        status: s.is_active ? 'Active' : 'Deactivated',
        room: bed ? `${bed.room} (Bed ${bed.bed})` : null
      };
    });
  }, [data]);

  const filtered = useMemo(() => {
    let list = students;
    if (filterStatus !== 'All') list = list.filter(s => s.status === filterStatus);
    if (search) list = list.filter(s =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      s.roll_no?.toLowerCase().includes(search.toLowerCase()) ||
      s.email?.toLowerCase().includes(search.toLowerCase())
    );
    return sortStudents(list, sortMode);
  }, [students, search, sortMode, filterStatus]);

  const handleAction = async () => {
    if (!actionModal) return;
    setActionLoading(true);
    try {
      const { type, student } = actionModal;
      if (type === 'deactivate') await wardenService.deactivateStudent(student.id);
      else if (type === 'activate') await wardenService.activateStudent(student.id);
      else if (type === 'delete') await wardenService.deleteStudent(student.id);
      success(`Student ${type}d successfully!`);
      refetch();
      setActionModal(null);
    } catch (err) { error(err?.response?.data?.error || 'Action failed'); }
    finally { setActionLoading(false); }
  };

  const handleBulkAction = async (action) => {
    if (!selectedIds.length) { error('Select at least one student'); return; }
    try {
      if (action === 'activate') await wardenService.bulkActivate(selectedIds);
      else if (action === 'deactivate') await wardenService.bulkDeactivate(selectedIds);
      else if (action === 'delete') await wardenService.bulkDelete(selectedIds);
      success(`Bulk ${action} complete.`);
      setSelectedIds([]);
      refetch();
    } catch { error('Bulk action failed'); }
  };

  const handleEditSave = async () => {
    setActionLoading(true);
    try {
      await wardenService.updateStudent(editModal.id, editForm);
      success('Student updated!');
      setEditModal(null);
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Update failed'); }
    finally { setActionLoading(false); }
  };

  const toggleSelect = (id) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  const selectAll = () => setSelectedIds(filtered.map(s => s.id));

  return (
    <div className="animate-section">
      <PageTitle title="Students" />
      <div className="section-header">
        <h1 className="section-title">Students ({filtered.length})</h1>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16, alignItems: 'center' }}>
        <SearchBox value={search} onChange={setSearch} placeholder="Search name, roll, email..." style={{ flex: '1 1 200px' }} />
        <select className="form-control-custom" style={{ width: 'auto' }} value={sortMode} onChange={e => setSortMode(e.target.value)}>
          {SORT_MODES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
        <select className="form-control-custom" style={{ width: 'auto' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          {['All','Active','Deactivated'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Bulk actions */}
      {selectedIds.length > 0 && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{selectedIds.length} selected</span>
          <button className="btn-success-custom" style={{ padding: '6px 14px', fontSize: '0.78rem' }} onClick={() => handleBulkAction('activate')}>Activate All</button>
          <button className="btn-warning-custom" style={{ padding: '6px 14px', fontSize: '0.78rem' }} onClick={() => handleBulkAction('deactivate')}>Deactivate All</button>
          <button className="btn-danger-custom" style={{ padding: '6px 14px', fontSize: '0.78rem' }} onClick={() => handleBulkAction('delete')}>Delete All</button>
          <button className="btn-ghost" style={{ padding: '5px 12px', fontSize: '0.78rem' }} onClick={() => setSelectedIds([])}>Clear</button>
        </div>
      )}

      <div className="card-solid" style={{ overflow: 'hidden', padding: 0 }}>
        <div className="table-wrapper">
          <table className="table-custom">
            <thead>
              <tr>
                <th><input type="checkbox" onChange={selectAll} checked={selectedIds.length === filtered.length && filtered.length > 0} aria-label="Select all" /></th>
                <th>Student</th><th>Roll No</th><th>Phone</th><th>Room</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td><input type="checkbox" checked={selectedIds.includes(s.id)} onChange={() => toggleSelect(s.id)} aria-label={`Select ${s.name}`} /></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #4338ca, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.7rem', flexShrink: 0 }}>
                        {getInitials(s.name)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{s.roll_no}</td>
                  <td>{s.phone || '-'}</td>
                  <td>{s.room || '-'}</td>
                  <td><StatusBadge status={s.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn-ghost" style={{ padding: '5px 10px', fontSize: '0.78rem' }}
                        onClick={() => { setEditModal(s); setEditForm({ name: s.name, email: s.email, phone: s.phone, course: s.course }); }}>
                        <i className="bi bi-pencil" />
                      </button>
                      {s.status === 'Active'
                        ? <button className="btn-warning-custom" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => setActionModal({ type: 'deactivate', student: s })}><i className="bi bi-pause-circle" /></button>
                        : <button className="btn-success-custom" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => setActionModal({ type: 'activate', student: s })}><i className="bi bi-play-circle" /></button>
                      }
                      <button className="btn-danger-custom" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={() => setActionModal({ type: 'delete', student: s })}><i className="bi bi-trash3" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>No students found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!actionModal}
        onClose={() => setActionModal(null)}
        onConfirm={handleAction}
        title={actionModal?.type === 'delete' ? 'Delete Student' : actionModal?.type === 'activate' ? 'Activate Student' : 'Deactivate Student'}
        message={`Are you sure you want to ${actionModal?.type} ${actionModal?.student?.name}?`}
        confirmText={actionModal?.type}
        confirmVariant={actionModal?.type === 'delete' ? 'danger' : 'primary'}
        loading={actionLoading}
      />

      <Modal isOpen={!!editModal} onClose={() => setEditModal(null)} title="Edit Student"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setEditModal(null)}>Cancel</button>
            <button className="btn-primary-custom" onClick={handleEditSave} disabled={actionLoading}>
              {actionLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        {['name', 'email', 'phone', 'course'].map(field => (
          <div key={field} className="form-field">
            <label className="form-label">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            <input className="form-control-custom" value={editForm[field] || ''}
              onChange={e => setEditForm(p => ({ ...p, [field]: e.target.value }))} />
          </div>
        ))}
      </Modal>
    </div>
  );
}
