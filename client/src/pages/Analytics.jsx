import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, AreaChart, Area,
} from 'recharts';
import api from '../api/client';
import SensorChart from '../components/SensorChart';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#13132a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px' }}>
      <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ fontSize: '12px', color: p.color || 'var(--brand)', margin: '2px 0' }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(3) : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [energy, setEnergy] = useState(null);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/analytics/energy?days=${days}`).then(r => { setEnergy(r.data); setLoading(false); });
  }, [days]);

  const pieData = energy?.perDevice?.slice(0, 6).map(d => ({ name: d.name, value: parseFloat(d.total_kwh) })) || [];

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 4px' }}>Analytics</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>Energy consumption & sensor telemetry</p>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {[7, 14, 30].map(d => (
            <button key={d} onClick={() => setDays(d)}
              style={{ padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 500, cursor: 'pointer', border: `1px solid ${days === d ? 'var(--brand)' : 'var(--border)'}`, background: days === d ? 'var(--brand-dim)' : 'var(--bg-card)', color: days === d ? 'var(--brand)' : 'var(--text-secondary)', transition: 'all 0.15s' }}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* Summary */}
      {energy?.summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '24px' }}>
          {[
            { label: 'Total Consumption', value: `${energy.summary.total_kwh} kWh`, icon: '⚡', color: '#f59e0b' },
            { label: 'Total Cost', value: `₹${energy.summary.total_cost_inr}`, icon: '💰', color: '#10b981' },
            { label: 'Daily Average', value: `${energy.summary.avg_daily_kwh} kWh`, icon: '📊', color: '#3b82f6' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '18px', borderColor: `${s.color}22`, background: `linear-gradient(135deg, var(--bg-card), ${s.color}06)` }}>
              <div style={{ fontSize: '22px', marginBottom: '8px' }}>{s.icon}</div>
              <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>{s.value}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>{s.label} ({days}d)</div>
            </div>
          ))}
        </div>
      )}

      {loading
        ? <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>Loading analytics...</div>
        : <>
          {/* Daily energy bar chart */}
          <div className="card" style={{ padding: '20px', marginBottom: '20px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>Daily Energy Consumption (kWh)</div>
            <div style={{ height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={energy?.daily?.map(d => ({ ...d, date: new Date(d.logged_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) }))}>
                  <defs>
                    <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#55557a' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#55557a' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="total_kwh" name="kWh" stroke="#10b981" strokeWidth={2} fill="url(#energyGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '20px', marginBottom: '20px' }}>
            {/* Per-device bar */}
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>Per-Device Consumption</div>
              <div style={{ height: '240px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={energy?.perDevice?.slice(0, 8).map(d => ({ ...d, name: d.name.length > 14 ? d.name.slice(0, 14) + '…' : d.name, kwh: parseFloat(d.total_kwh), cost: parseFloat(d.total_cost_inr) }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#55557a' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#55557a' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="kwh" name="kWh" radius={[4, 4, 0, 0]}>
                      {energy?.perDevice?.slice(0, 8).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Pie */}
            <div className="card" style={{ padding: '20px' }}>
              <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>Share by Device</div>
              <div style={{ height: '240px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => `${parseFloat(v).toFixed(3)} kWh`} contentStyle={{ background: '#13132a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '10px', color: '#8888aa' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Sensor chart */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>Sensor Telemetry — 48h</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>Real-time temperature & humidity from IoT sensors</div>
            <SensorChart hours={48} />
          </div>

          {/* Device table */}
          <div className="card" style={{ padding: '20px', marginTop: '20px' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>Cost Breakdown by Device</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    {['Device', 'Room', 'Type', 'Consumption', 'Cost (INR)'].map(h => (
                      <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {energy?.perDevice?.map((d, i) => (
                    <tr key={d.id} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                      <td style={{ padding: '10px 12px', color: 'var(--text-primary)', fontWeight: 500 }}>{d.name}</td>
                      <td style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>{d.room_name}</td>
                      <td style={{ padding: '10px 12px' }}>
                        <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '20px', background: 'rgba(255,255,255,0.06)', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{d.type}</span>
                      </td>
                      <td style={{ padding: '10px 12px', color: 'var(--brand)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{d.total_kwh} kWh</td>
                      <td style={{ padding: '10px 12px', color: '#f59e0b', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>₹{d.total_cost_inr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      }
    </div>
  );
}
