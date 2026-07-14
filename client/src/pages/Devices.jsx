import React, { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import DeviceCard from '../components/DeviceCard';
import { useSocket } from '../context/SocketContext';

export default function Devices() {
  const [devices, setDevices] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { socket } = useSocket();

  const fetchDevices = useCallback(() => {
    api.get('/devices').then(r => { setDevices(r.data.devices); setLoading(false); });
  }, []);

  useEffect(() => {
    fetchDevices();
    api.get('/rooms').then(r => setRooms(r.data.rooms));
  }, [fetchDevices]);

  useEffect(() => {
    if (!socket) return;
    const handler = (updated) => setDevices(prev => prev.map(d => d.id === updated.id ? { ...d, ...updated } : d));
    socket.on('device:update', handler);
    return () => socket.off('device:update', handler);
  }, [socket]);

  const handleUpdate = (updated) => setDevices(prev => prev.map(d => d.id === updated.id ? { ...d, ...updated } : d));

  const types = ['all', ...new Set(devices.map(d => d.type))];

  const filtered = devices.filter(d => {
    const roomOk = selectedRoom === 'all' || d.room_id === selectedRoom;
    const typeOk = typeFilter === 'all' || d.type === typeFilter;
    const searchOk = !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.room_name?.toLowerCase().includes(search.toLowerCase());
    return roomOk && typeOk && searchOk;
  });

  const activeCount = filtered.filter(d => d.is_on).length;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>Devices</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>{activeCount} of {filtered.length} devices active</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text" placeholder="Search devices..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: '10px', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-primary)', fontSize: '13px', outline: 'none', width: '200px' }}
        />

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[{ id: 'all', name: 'All Rooms', icon: '🏠' }, ...rooms].map(r => (
            <button key={r.id} onClick={() => setSelectedRoom(r.id)}
              style={{ padding: '7px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', border: `1px solid ${selectedRoom === r.id ? 'var(--brand)' : 'var(--border)'}`, background: selectedRoom === r.id ? 'var(--brand-dim)' : 'var(--bg-card)', color: selectedRoom === r.id ? 'var(--brand)' : 'var(--text-secondary)', transition: 'all 0.15s' }}>
              {r.icon} {r.name}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {types.map(t => (
            <button key={t} onClick={() => setTypeFilter(t)}
              style={{ padding: '7px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 500, cursor: 'pointer', border: `1px solid ${typeFilter === t ? 'rgba(139,92,246,0.5)' : 'var(--border)'}`, background: typeFilter === t ? 'rgba(139,92,246,0.12)' : 'var(--bg-card)', color: typeFilter === t ? '#8b5cf6' : 'var(--text-secondary)', transition: 'all 0.15s', textTransform: 'capitalize' }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading
        ? <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Loading devices...</div>
        : filtered.length === 0
          ? <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>No devices match filters</div>
          : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
            {filtered.map(d => <DeviceCard key={d.id} device={d} onUpdate={handleUpdate} />)}
          </div>
      }
    </div>
  );
}
