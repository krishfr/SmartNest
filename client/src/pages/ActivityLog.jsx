import React, { useEffect, useState } from 'react';
import api from '../api/client';

const ACTION_COLORS = { DEVICE_ON: '#10b981', DEVICE_OFF: '#6b7280', DEVICE_UPDATED: '#3b82f6', SCENE_ACTIVATED: '#8b5cf6', automation: '#f59e0b' };
const SOURCE_BADGES = { user: { label: 'User', color: '#3b82f6' }, scene: { label: 'Scene', color: '#8b5cf6' }, automation: { label: 'Auto', color: '#f59e0b' }, system: { label: 'System', color: '#6b7280' } };

export default function ActivityLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(50);

  useEffect(() => {
    setLoading(true);
    api.get(`/activity?limit=${limit}`).then(r => { setLogs(r.data.logs); setLoading(false); });
  }, [limit]);

  const formatTime = (ts) => new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>Activity Log</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>All device actions and automation events</p>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {[30, 50, 100].map(l => (
            <button key={l} onClick={() => setLimit(l)}
              style={{ padding: '7px 12px', borderRadius: '8px', fontSize: '12px', cursor: 'pointer', border: `1px solid ${limit === l ? 'var(--brand)' : 'var(--border)'}`, background: limit === l ? 'var(--brand-dim)' : 'var(--bg-card)', color: limit === l ? 'var(--brand)' : 'var(--text-secondary)' }}>
              Last {l}
            </button>
          ))}
        </div>
      </div>

      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        {loading
          ? <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>Loading...</div>
          : logs.length === 0
            ? <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-muted)' }}>No activity recorded yet</div>
            : <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-hover)' }}>
                    {['Time', 'Action', 'Device', 'User', 'Source', 'Details'].map(h => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log, i) => {
                    const badge = SOURCE_BADGES[log.source] || SOURCE_BADGES.system;
                    const actionColor = ACTION_COLORS[log.action] || 'var(--text-secondary)';
                    let details = '';
                    try { const d = typeof log.details === 'string' ? JSON.parse(log.details) : log.details; details = d?.device_name || d?.scene_name || d?.reason || ''; } catch {}
                    return (
                      <tr key={log.id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                        <td style={{ padding: '10px 14px', color: 'var(--text-muted)', whiteSpace: 'nowrap', fontFamily: 'monospace', fontSize: '11px' }}>{formatTime(log.created_at)}</td>
                        <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                          <span style={{ fontSize: '11px', fontWeight: 600, color: actionColor, background: `${actionColor}18`, padding: '3px 8px', borderRadius: '6px' }}>{log.action}</span>
                        </td>
                        <td style={{ padding: '10px 14px', color: 'var(--text-secondary)' }}>{log.device_name || '—'}</td>
                        <td style={{ padding: '10px 14px', color: 'var(--text-secondary)' }}>
                          {log.user_avatar && <span style={{ marginRight: '4px' }}>{log.user_avatar}</span>}
                          {log.user_name || '—'}
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '20px', background: `${badge.color}15`, color: badge.color, fontWeight: 600 }}>{badge.label}</span>
                        </td>
                        <td style={{ padding: '10px 14px', color: 'var(--text-muted)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{details}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  );
}
