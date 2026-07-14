import React, { useEffect, useState } from 'react';
import api from '../api/client';

export default function Scenes() {
  const [scenes, setScenes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    api.get('/scenes').then(r => { setScenes(r.data.scenes); setLoading(false); });
  }, []);

  const activate = async (scene) => {
    setActivating(scene.id);
    try {
      const res = await api.post(`/scenes/${scene.id}/activate`);
      setToast(`✅ ${res.data.message}`);
      setScenes(prev => prev.map(s => s.id === scene.id ? { ...s, last_activated: new Date().toISOString() } : s));
    } catch (err) {
      setToast(`❌ ${err.response?.data?.message || 'Activation failed'}`);
    } finally {
      setActivating(null);
      setTimeout(() => setToast(''), 3000);
    }
  };

  const TRIGGER_LABELS = { manual: '👆 Manual', schedule: '⏰ Scheduled', sensor: '📡 Sensor-triggered' };

  if (loading) return <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Loading scenes...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>Automation Scenes</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>One-tap multi-device orchestration</p>
        </div>
        {toast && <div style={{ fontSize: '13px', color: toast.startsWith('✅') ? 'var(--brand)' : 'var(--danger)', background: toast.startsWith('✅') ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)', padding: '8px 14px', borderRadius: '10px', border: `1px solid ${toast.startsWith('✅') ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}` }}>{toast}</div>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
        {scenes.map(scene => (
          <div key={scene.id} className="card card-hover" style={{ padding: '24px', borderColor: `${scene.color}22`, background: `linear-gradient(135deg, var(--bg-card), ${scene.color}06)` }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: `${scene.color}18`, border: `1px solid ${scene.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>
                  {scene.icon}
                </div>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>{scene.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{TRIGGER_LABELS[scene.trigger_type]}</div>
                </div>
              </div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: scene.color, background: `${scene.color}15`, padding: '4px 10px', borderRadius: '20px' }}>
                {scene.action_count} actions
              </div>
            </div>

            {scene.description && (
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 16px', lineHeight: 1.5 }}>{scene.description}</p>
            )}

            {scene.last_activated && (
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Last run: {new Date(scene.last_activated).toLocaleString('en-IN')}
              </div>
            )}

            <button
              onClick={() => activate(scene)}
              disabled={!!activating}
              style={{
                width: '100%', padding: '10px', borderRadius: '10px', border: 'none', cursor: activating ? 'wait' : 'pointer',
                background: activating === scene.id ? 'rgba(255,255,255,0.06)' : scene.color,
                color: activating === scene.id ? 'var(--text-muted)' : 'white',
                fontSize: '13px', fontWeight: 600, transition: 'all 0.2s',
                opacity: activating && activating !== scene.id ? 0.4 : 1,
              }}
            >
              {activating === scene.id ? '⏳ Activating...' : '▶ Activate Scene'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
