import React, { useState } from 'react';
import api from '../api/client';

const DEVICE_ICONS = {
  light: '💡', fan: '🌀', ac: '❄️', lock: '🔒',
  sensor: '📡', switch: '🔘', curtain: '🪟', ir_blaster: '📱',
};

const DEVICE_COLORS = {
  light: '#f59e0b', fan: '#3b82f6', ac: '#06b6d4', lock: '#8b5cf6',
  sensor: '#10b981', switch: '#6366f1', curtain: '#f97316', ir_blaster: '#ec4899',
};

export default function DeviceCard({ device: initialDevice, onUpdate }) {
  const [device, setDevice] = useState(initialDevice);
  const [loading, setLoading] = useState(false);
  const [brightness, setBrightness] = useState(initialDevice.brightness || 100);

  const toggle = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await api.put(`/devices/${device.id}/toggle`);
      setDevice(res.data.device);
      if (onUpdate) onUpdate(res.data.device);
    } catch (err) {
      console.error('Toggle failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateBrightness = async (val) => {
    setBrightness(val);
    try {
      const res = await api.put(`/devices/${device.id}`, { brightness: val });
      setDevice(res.data.device);
      if (onUpdate) onUpdate(res.data.device);
    } catch (err) {}
  };

  const color = DEVICE_COLORS[device.type] || '#10b981';
  const icon = DEVICE_ICONS[device.type] || '🔌';

  return (
    <div className="card card-hover animate-fade-in" style={{
      padding: '16px',
      borderColor: device.is_on ? `${color}33` : 'var(--border)',
      background: device.is_on ? `linear-gradient(135deg, #13132a, ${color}08)` : 'var(--bg-card)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '10px',
            background: device.is_on ? `${color}20` : 'rgba(255,255,255,0.04)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px',
            border: `1px solid ${device.is_on ? `${color}40` : 'transparent'}`,
          }}>
            {icon}
          </div>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>{device.name}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{device.type.replace('_', ' ')}</div>
          </div>
        </div>

        {/* Toggle */}
        <div
          className={`toggle-track ${device.is_on ? 'toggle-on' : ''}`}
          onClick={toggle}
          style={{ background: device.is_on ? color : 'rgba(255,255,255,0.1)', opacity: loading ? 0.5 : 1 }}
          role="switch"
          aria-checked={device.is_on}
        >
          <div className="toggle-thumb" />
        </div>
      </div>

      {/* Room badge */}
      {device.room_name && (
        <div style={{ marginBottom: '10px' }}>
          <span style={{
            fontSize: '10px', padding: '3px 8px', borderRadius: '6px',
            background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)',
            border: '1px solid var(--border)',
          }}>
            {device.room_icon} {device.room_name}
          </span>
        </div>
      )}

      {/* Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: device.is_on && (device.type === 'light' || device.type === 'fan') ? '12px' : '0' }}>
        <div className="status-dot" style={{ background: device.is_on ? '#10b981' : '#374151', animation: device.is_on ? 'pulse 2s ease-in-out infinite' : 'none' }} />
        <span style={{ fontSize: '11px', color: device.is_on ? '#10b981' : 'var(--text-muted)', fontWeight: 500 }}>
          {device.is_on ? 'Active' : 'Inactive'}
        </span>
        {device.type === 'ac' && device.is_on && (
          <span style={{ fontSize: '11px', color: '#06b6d4', marginLeft: 'auto' }}>{device.temperature}°C</span>
        )}
        {device.type === 'lock' && (
          <span style={{ fontSize: '11px', color: device.is_on ? 'var(--danger)' : 'var(--brand)', marginLeft: 'auto', fontWeight: 600 }}>
            {device.is_on ? 'UNLOCKED' : 'LOCKED'}
          </span>
        )}
      </div>

      {/* Brightness slider for lights and fans */}
      {device.is_on && (device.type === 'light' || device.type === 'fan') && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{device.type === 'light' ? 'Brightness' : 'Speed'}</span>
            <span style={{ fontSize: '10px', color: color, fontWeight: 600 }}>{brightness}%</span>
          </div>
          <input
            type="range" min="0" max="100" value={brightness}
            onChange={(e) => setBrightness(parseInt(e.target.value))}
            onMouseUp={(e) => updateBrightness(parseInt(e.target.value))}
            onTouchEnd={(e) => updateBrightness(parseInt(e.target.value))}
            style={{ width: '100%', accentColor: color, '--value': `${brightness}%` }}
          />
        </div>
      )}

      {/* Signal strength */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{device.ip_address}</span>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>📶 {device.signal_strength} dBm</span>
      </div>
    </div>
  );
}
