import React, { useEffect, useState } from 'react';
import api from '../api/client';
import { useSocket } from '../context/SocketContext';

export default function Locks() {
  const [locks, setLocks] = useState([]);
  const [sensors, setSensors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(null);
  const { socket, latestReading } = useSocket();

  useEffect(() => {
    api.get('/devices').then(r => {
      setLocks(r.data.devices.filter(d => d.type === 'lock'));
      setSensors(r.data.devices.filter(d => d.type === 'sensor'));
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!socket) return;
    const h = (u) => {
      setLocks(p => p.map(d => d.id === u.id ? { ...d, ...u } : d));
      setSensors(p => p.map(d => d.id === u.id ? { ...d, ...u } : d));
    };
    socket.on('device:update', h);
    return () => socket.off('device:update', h);
  }, [socket]);

  const toggle = async (device) => {
    setToggling(device.id);
    try {
      const r = await api.put(`/devices/${device.id}/toggle`);
      setLocks(p => p.map(d => d.id === device.id ? { ...d, ...r.data.device } : d));
    } finally { setToggling(null); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Loading...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>Smart Locks & Security</h1>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>AirLock access control and motion sensors</p>
      </div>

      {/* Security status bar */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '20px', borderColor: locks.some(l => l.is_on) ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)', background: locks.some(l => l.is_on) ? 'rgba(239,68,68,0.06)' : 'rgba(16,185,129,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '28px' }}>{locks.some(l => l.is_on) ? '🔓' : '🔒'}</span>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: locks.some(l => l.is_on) ? 'var(--danger)' : 'var(--brand)' }}>
            {locks.some(l => l.is_on) ? 'PREMISES UNLOCKED' : 'PREMISES SECURED'}
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{locks.filter(l => !l.is_on).length}/{locks.length} locks secured</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Locks */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>🔐 Lock Devices</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {locks.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No lock devices found</div>}
            {locks.map(lock => (
              <div key={lock.id} className="card" style={{ padding: '18px', borderColor: lock.is_on ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.25)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: lock.is_on ? 'rgba(239,68,68,0.12)' : 'rgba(16,185,129,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', border: `1px solid ${lock.is_on ? 'rgba(239,68,68,0.3)' : 'rgba(16,185,129,0.3)'}` }}>
                      {lock.is_on ? '🔓' : '🔒'}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{lock.name}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{lock.room_name} · {lock.ip_address}</div>
                      <div style={{ fontSize: '11px', color: lock.is_on ? 'var(--danger)' : 'var(--brand)', fontWeight: 700, marginTop: '2px' }}>
                        {lock.is_on ? '● UNLOCKED' : '● LOCKED'}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => toggle(lock)} disabled={toggling === lock.id}
                    style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: toggling === lock.id ? 'wait' : 'pointer', fontSize: '12px', fontWeight: 600, background: lock.is_on ? 'var(--danger)' : 'var(--brand)', color: 'white', opacity: toggling === lock.id ? 0.6 : 1 }}>
                    {toggling === lock.id ? '…' : lock.is_on ? 'Lock' : 'Unlock'}
                  </button>
                </div>
                <div style={{ marginTop: '12px', padding: '8px 12px', borderRadius: '8px', background: 'var(--bg-hover)', display: 'flex', gap: '16px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>🔋 {lock.battery_level}%</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>📶 {lock.signal_strength} dBm</span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>FW {lock.firmware_version}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sensors */}
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>📡 Motion Sensors</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {sensors.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No sensors found</div>}
            {sensors.map(sensor => (
              <div key={sensor.id} className="card" style={{ padding: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', border: '1px solid rgba(16,185,129,0.2)' }}>📡</div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{sensor.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{sensor.room_name}</div>
                    <div style={{ fontSize: '11px', color: sensor.is_on ? 'var(--brand)' : 'var(--text-muted)', fontWeight: 500 }}>
                      {sensor.is_on ? '● Online' : '○ Offline'}
                    </div>
                  </div>
                </div>
                {latestReading && latestReading.deviceId === sensor.id && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[
                      { label: 'Temp', value: `${parseFloat(latestReading.temperature).toFixed(1)}°C`, color: '#ef4444' },
                      { label: 'Humidity', value: `${parseFloat(latestReading.humidity).toFixed(0)}%`, color: '#3b82f6' },
                      { label: 'Motion', value: latestReading.motion ? 'Detected' : 'Clear', color: latestReading.motion ? '#f59e0b' : 'var(--brand)' },
                      { label: 'Lux', value: `${parseFloat(latestReading.lux).toFixed(0)} lx`, color: '#8b5cf6' },
                    ].map(s => (
                      <div key={s.label} style={{ padding: '8px', borderRadius: '6px', background: 'var(--bg-hover)', border: '1px solid var(--border)' }}>
                        <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{s.label}</div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: s.color }}>{s.value}</div>
                      </div>
                    ))}
                  </div>
                )}
                {(!latestReading || latestReading.deviceId !== sensor.id) && (
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '8px' }}>Awaiting live reading...</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
