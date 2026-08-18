import { useState, useMemo } from 'react';
import { useNotification } from '../../context/NotificationContext';
import { wardenService } from '../../services/wardenService';
import StatusBadge from '../common/StatusBadge';
import PageTitle from '../common/PageTitle';
import Loader from '../common/Loader';

export default function WardenRooms({ data, loading, refetch }) {
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedBed, setSelectedBed] = useState('');
  const [allocating, setAllocating] = useState(false);
  const { success, error } = useNotification();

  const rooms = useMemo(() => {
    const beds = data?.all_beds || [];
    const map = {};
    beds.forEach(bed => {
      if (!map[bed.room]) map[bed.room] = { id: bed.room, room_number: bed.room, room_type: '', beds: [] };
      map[bed.room].beds.push({ id: bed.id, bed_number: bed.bed, status: bed.status, student_name: bed.student !== 'None' ? bed.student : null });
    });
    return Object.values(map).map(r => ({
      ...r,
      status: r.beds.every(b => b.status === 'Occupied') ? 'Occupied' : 'Vacant'
    }));
  }, [data]);

  const requests = (data?.room_requests || []).filter(r => r.status === 'Pending');
  const allBeds = data?.vacant_beds || [];

  const groupedBeds = useMemo(() => {
    const groups = {};
    allBeds.forEach(b => {
      let category = 'Other';
      const blockMatch = b.label.match(/\[(.*?) -/);
      const typeMatch = b.label.match(/\(([^()]+)\)$/);
      if (blockMatch && typeMatch) {
        category = `${blockMatch[1]} - ${typeMatch[1]}`;
      }

      if (selectedRequest) {
        const isBoys = blockMatch && blockMatch[1].includes('Boys');
        const isGirls = blockMatch && blockMatch[1].includes('Girls');
        if (selectedRequest.gender === 'Male' && !isBoys) return;
        if (selectedRequest.gender === 'Female' && !isGirls) return;
        if (typeMatch && selectedRequest.pref && typeMatch[1] !== selectedRequest.pref) return;
      }

      if (!groups[category]) groups[category] = [];
      groups[category].push(b);
    });
    return groups;
  }, [allBeds, selectedRequest]);

  const handleAllocate = async () => {
    if (!selectedRequest || !selectedBed) { error('Select a request and a bed'); return; }
    setAllocating(true);
    try {
      const res = await wardenService.allocateRoom(selectedRequest.id, selectedBed);
      success(res.message || 'Room allocated!');
      setSelectedRequest(null);
      setSelectedBed('');
      refetch();
    } catch (err) { error(err?.response?.data?.error || 'Allocation failed'); }
    finally { setAllocating(false); }
  };

  if (loading && !data) return <Loader />;

  return (
    <div className="animate-section">
      <PageTitle title="Room Allocation" />
      <div className="section-header">
        <h1 className="section-title">Room Allocation</h1>
      </div>

      {/* Allocation panel */}
      {requests.length > 0 && (
        <div className="card-solid" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1rem' }}>Assign Room to Pending Request</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 14 }}>
            <div className="form-field">
              <label className="form-label">Select Request</label>
              <select className="form-control-custom" value={selectedRequest?.id || ''}
                onChange={e => { const r = requests.find(r => r.id == e.target.value); setSelectedRequest(r || null); setSelectedBed(''); }}>
                <option value="">-- Choose Request --</option>
                {requests.map(r => <option key={r.id} value={r.id}>{r.student} ({r.pref})</option>)}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Assign Bed</label>
              <select className="form-control-custom" value={selectedBed} onChange={e => setSelectedBed(e.target.value)}>
                <option value="">-- Select Bed --</option>
                {Object.entries(groupedBeds).map(([category, beds]) => (
                  <optgroup key={category} label={category}>
                    {beds.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
          <button className="btn-primary-custom" onClick={handleAllocate} disabled={allocating}>
            {allocating ? 'Allocating...' : <><i className="bi bi-check2-all" /> Allocate Room</>}
          </button>
        </div>
      )}

      {/* Room grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16, marginBottom: 24 }}>
        {rooms.map(room => (
          <div key={room.id} className="card-solid" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <h4 style={{ fontWeight: 700, marginBottom: 2 }}>Room {room.room_number}</h4>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{room.room_type}</p>
              </div>
              <span className={`badge-status ${room.status === 'Vacant' ? 'badge-vacant' : 'badge-occupied'}`}>{room.status}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {(room.beds || []).map(bed => (
                <div key={bed.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 10px', background: 'var(--bg-base)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem' }}>
                  <span>Bed {bed.bed_number}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {bed.student_name && <span style={{ fontWeight: 600 }}>{bed.student_name}</span>}
                    <StatusBadge status={bed.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
