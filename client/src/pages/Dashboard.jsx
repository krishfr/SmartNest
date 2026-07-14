import React, { useEffect, useState } from 'react';
import api from '../api/client';
import StatCard from '../components/StatCard';
import SensorChart from '../components/SensorChart';
import { useSocket } from '../context/SocketContext';

const PAGE = { title: 'Dashboard', sub: 'Your smart home at a glance' };

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [scenes, setScenes] = useState([]);
  const [activating, setActivating] = useState(null);
  const [latestSensor, setLatestSensor] = useState(null);
  const [sceneMsg, setSceneMsg] = useState('');
  const { latestReading, connected } = useSocket();

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/alerts?resolved=false'),
      api.get('/scenes'),
      api.get('/sensors/live'),
    ]).then(([s, a, sc, sr]) => {
      setStats(s.data.stats);
      setAlerts(a.data.alerts.slice(0, 4));
      setScenes(sc.data.scenes);
      if (sr.data.readings?.length) setLatestSensor(sr.data.readings[0]);
    });
  }, []);

  useEffect(() => { if (latestReading) setLatestSensor(latestReading); }, [latestReading]);

  const activateScene = async (scene) => {
    setActivating(scene.id);
    try {
      await api.post(`/scenes/${scene.id}/activate`);
      setSceneMsg(`✅ "${scene.name}" activated`);
      setTimeout(() => setSceneMsg(''), 3000);
    } catch { setSceneMsg('❌ Failed'); setTimeout(() => setSceneMsg(''), 3000); }
    finally { setActivating(null); }
  };

  const resolveAlert = async (id) => {
    await api.put(`/alerts/${id}/resolve`);
    setAlerts(a => a.filter(x => x.id !== id));
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{PAGE.title}</h1>
          <span style={{ fontSize: '10px', padding: '3px 8px', borderRadius: '20px', background: connected ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', color: connected ? 'var(--brand)' : 'var(--danger)', fontWeight: 600, border: `1px solid ${connected ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
            {connected ? '● LIVE' : '○ OFFLINE'}
          </span>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>{PAGE.sub}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard icon="💡" label="Active Devices" value={stats?.active ?? '—'} sub={`of ${stats?.total ?? '—'} total`} color="#10b981" trend={5} />
        <StatCard icon="🏠" label="Rooms" value={stats?.total_rooms ?? '—'} sub="monitored zones" color="#3b82f6" />
        <StatCard icon="⚡" label="Today's Energy" value={stats?.today_kwh ? `${stats.today_kwh} kWh` : '—'} sub={`₹${stats?.today_cost ?? 0} estimated`} color="#f59e0b" />
        <StatCard icon="🔔" label="Active Alerts" value={stats?.unresolved_alerts ?? '—'} sub="require attention" color="#ef4444" />
        {latestSensor && <>
          <StatCard icon="🌡️" label="Temperature" value={`${parseFloat(latestSensor.temperature ?? 0).toFixed(1)}°C`} sub="Entrance sensor" color="#f97316" />
          <StatCard icon="💧" label="Humidity" value={`${parseFloat(latestSensor.humidity ?? 0).toFixed(0)}%`} sub="Entrance sensor" color="#06b6d4" />
        </>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', marginBottom: '20px' }}>
        {/* Sensor Chart */}
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>Live Sensor Telemetry</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>Temperature & humidity — last 24h</div>
            </div>
            <span style={{ fontSize: '10px', color: 'var(--brand)', background: 'rgba(16,185,129,0.1)', padding: '3px 8px', borderRadius: '6px', border: '1px solid rgba(16,185,129,0.2)' }}>Updates every 10s</span>
          </div>
          <SensorChart hours={24} />
        </div>

        {/* Alerts */}
        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '14px' }}>🔔 Active Alerts</div>
          {alerts.length === 0
            ? <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>No active alerts 🎉</div>
            : <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, overflowY: 'auto' }}>
              {alerts.map(a => (
                <div key={a.id} style={{ padding: '10px 12px', borderRadius: '10px', background: 'var(--bg-hover)', border: `1px solid ${a.severity === 'critical' ? 'rgba(239,68,68,0.25)' : a.severity === 'warning' ? 'rgba(245,158,11,0.25)' : 'rgba(59,130,246,0.25)'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 600, color: a.severity === 'critical' ? 'var(--danger)' : a.severity === 'warning' ? 'var(--warning)' : 'var(--info)', marginBottom: '2px' }}>{a.type}</div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{a.message}</div>
                      {a.room_name && <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '2px' }}>{a.room_name}</div>}
                    </div>
                    <button onClick={() => resolveAlert(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '13px', flexShrink: 0, padding: '2px' }} title="Resolve">✓</button>
                  </div>
                </div>
              ))}
            </div>
          }
        </div>
      </div>

      {/* Scenes */}
      <div className="card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>⚡ Quick Scenes</div>
          {sceneMsg && <span style={{ fontSize: '12px', color: sceneMsg.startsWith('✅') ? 'var(--brand)' : 'var(--danger)' }}>{sceneMsg}</span>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '12px' }}>
          {scenes.map(s => (
            <button key={s.id} onClick={() => activateScene(s)} disabled={activating === s.id}
              style={{
                padding: '16px 12px', borderRadius: '12px', cursor: activating === s.id ? 'wait' : 'pointer',
                background: activating === s.id ? 'var(--bg-hover)' : `${s.color}12`,
                border: `1px solid ${s.color}30`,
                display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px',
                transition: 'all 0.15s', opacity: activating && activating !== s.id ? 0.5 : 1,
              }}
              onMouseEnter={e => { if (activating !== s.id) e.currentTarget.style.background = `${s.color}22`; }}
              onMouseLeave={e => { if (activating !== s.id) e.currentTarget.style.background = `${s.color}12`; }}
            >
              <span style={{ fontSize: '24px' }}>{s.icon}</span>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', textAlign: 'left' }}>{s.name}</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textAlign: 'left', marginTop: '2px' }}>{s.action_count} actions</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
