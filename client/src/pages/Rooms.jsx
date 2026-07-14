import React, { useEffect, useState } from 'react';
import api from '../api/client';
import DeviceCard from '../components/DeviceCard';

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [roomDevices, setRoomDevices] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/rooms').then(r => {
      setRooms(r.data.rooms);
      setLoading(false);
      if (r.data.rooms.length) setExpanded(r.data.rooms[0].id);
    });
  }, []);

  const loadRoomDevices = async (roomId) => {
    if (roomDevices[roomId]) return;
    const r = await api.get(`/rooms/${roomId}/devices`);
    setRoomDevices(prev => ({ ...prev, [roomId]: r.data.devices }));
  };

  const handleExpand = async (roomId) => {
    if (expanded === roomId) { setExpanded(null); return; }
    setExpanded(roomId);
    await loadRoomDevices(roomId);
  };

  const handleDeviceUpdate = (roomId, updated) => {
    setRoomDevices(prev => ({
      ...prev,
      [roomId]: prev[roomId]?.map(d => d.id === updated.id ? { ...d, ...updated } : d),
    }));
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Loading rooms...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>Rooms</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>Manage devices by room</p>
      </div>

      {/* Room summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        {rooms.map(r => (
          <div key={r.id} className="card card-hover" onClick={() => handleExpand(r.id)}
            style={{ padding: '16px', cursor: 'pointer', borderColor: expanded === r.id ? 'var(--border-accent)' : 'var(--border)', background: expanded === r.id ? 'var(--brand-dim)' : 'var(--bg-card)' }}>
            <div style={{ fontSize: '28px', marginBottom: '8px' }}>{r.icon}</div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>{r.name}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--brand)' }}>{r.active_count}</span>/{r.device_count} active
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '4px' }}>Floor {r.floor}</div>
          </div>
        ))}
      </div>

      {/* Expanded room devices */}
      {rooms.filter(r => r.id === expanded).map(room => (
        <div key={room.id} className="animate-fade-in">
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <span style={{ fontSize: '24px' }}>{room.icon}</span>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{room.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{room.device_count} devices · Floor {room.floor}</div>
              </div>
            </div>

            {roomDevices[room.id]
              ? roomDevices[room.id].length === 0
                ? <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '13px' }}>No devices in this room</div>
                : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
                  {roomDevices[room.id].map(d => (
                    <DeviceCard key={d.id} device={d} onUpdate={(u) => handleDeviceUpdate(room.id, u)} />
                  ))}
                </div>
              : <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)', fontSize: '13px' }}>Loading...</div>
            }
          </div>
        </div>
      ))}
    </div>
  );
}
