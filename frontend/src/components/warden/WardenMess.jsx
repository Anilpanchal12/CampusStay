import { useState, useEffect } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { wardenService } from '../../services/wardenService';
import StatusBadge from '../common/StatusBadge';
import DataTable from '../common/DataTable';
import PageTitle from '../common/PageTitle';
import { formatDate } from '../../utils/helpers';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export default function WardenMess({ data, loading, refetch }) {
  const initialMenu = DAYS.reduce((acc, day) => ({ ...acc, [day]: { breakfast: '', lunch: '', dinner: '' } }), {});
  const [menu, setMenu] = useState(initialMenu);
  const [saving, setSaving] = useState(false);
  const { success, error } = useNotification();

  useEffect(() => {
    if (data?.mess_menu) {
      const newMenu = { ...initialMenu };
      data.mess_menu.forEach(item => {
        newMenu[item.day] = { breakfast: item.breakfast || '', lunch: item.lunch || '', dinner: item.dinner || '' };
      });
      setMenu(newMenu);
    }
  }, [data?.mess_menu]);

  const handleAction = async (type, id, action) => {
    try {
      const res = await wardenService.takeAction(type, id, action);
      success(res.message || 'Done!');
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Action failed'); }
  };

  const handleMenuSave = async () => {
    setSaving(true);
    try {
      const menuArr = Object.entries(menu).map(([day, meals]) => ({ day, ...meals }));
      const res = await wardenService.updateMenu({ menu: menuArr });
      success(res.message || 'Menu updated!');
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Failed to update menu'); }
    finally { setSaving(false); }
  };

  return (
    <div className="animate-section">
      <PageTitle title="Mess Management" />
      <div className="section-header">
        <h1 className="section-title">Mess Management</h1>
      </div>

      {/* Menu Editor */}
      <div className="card-solid" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Set Weekly Menu</h3>
        <div className="table-wrapper">
          <table className="table-custom">
            <thead><tr><th>Day</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th></tr></thead>
            <tbody>
              {DAYS.map(day => (
                <tr key={day}>
                  <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{day}</td>
                  {['breakfast','lunch','dinner'].map(meal => (
                    <td key={meal}>
                      <input className="form-control-custom" style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                        placeholder={meal.charAt(0).toUpperCase() + meal.slice(1) + '...'}
                        value={menu[day][meal]}
                        onChange={e => setMenu(p => ({ ...p, [day]: { ...p[day], [meal]: e.target.value } }))}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button className="btn-primary-custom" style={{ marginTop: 16 }} onClick={handleMenuSave} disabled={saving}>
          {saving ? 'Saving...' : <><i className="bi bi-floppy-fill" /> Save Menu</>}
        </button>
      </div>

      {/* Special Meal Requests */}
      <div className="card-solid" style={{ padding: 24, marginBottom: 20 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Special Meal Requests</h3>
        <DataTable
          columns={[
            { label: 'Student', key: 'student' },
            { label: 'Date', key: 'date', render: v => formatDate(v) },
            { label: 'Description', key: 'desc' },
            { label: 'Status', key: 'status', render: v => <StatusBadge status={v} /> },
          ]}
          data={data?.special_meals || []}
          loading={loading && !data}
          emptyMessage="No special meal requests."
          renderActions={row => row.status === 'Pending' ? (
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn-success-custom" style={{ padding: '5px 10px', fontSize: '0.75rem' }} onClick={() => handleAction('special_meal', row.id, 'Approved')}>Approve</button>
              <button className="btn-danger-custom" style={{ padding: '5px 10px', fontSize: '0.75rem' }} onClick={() => handleAction('special_meal', row.id, 'Rejected')}>Reject</button>
            </div>
          ) : null}
        />
      </div>

      {/* Food Feedback */}
      <div className="card-solid" style={{ padding: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Food Quality Feedback</h3>
        <DataTable
          columns={[
            { label: 'Student', key: 'student' },
            { label: 'Rating', key: 'rating', render: v => `${'⭐'.repeat(parseInt(v))} (${v}/5)` },
            { label: 'Comments', key: 'comments' },
          ]}
          data={data?.mess_feedback || []}
          loading={loading && !data}
          emptyMessage="No feedback yet."
        />
      </div>
    </div>
  );
}
