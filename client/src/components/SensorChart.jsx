import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import api from '../api/client';
import { useSocket } from '../context/SocketContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#13132a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '10px 14px' }}>
      <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ fontSize: '12px', color: p.color, margin: '2px 0' }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</strong>
          {p.name === 'Temperature' ? '°C' : p.name === 'Humidity' ? '%' : ''}
        </p>
      ))}
    </div>
  );
};

export default function SensorChart({ hours = 24 }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { latestReading } = useSocket();

  useEffect(() => {
    api.get(`/sensors/history?hours=${hours}`).then((res) => {
      const formatted = res.data.history.map((r) => ({
        time: new Date(r.recorded_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        Temperature: parseFloat(parseFloat(r.temperature).toFixed(1)),
        Humidity: parseFloat(parseFloat(r.humidity).toFixed(1)),
        Motion: r.motion ? 1 : 0,
        Lux: parseFloat(parseFloat(r.lux).toFixed(0)),
      }));
      setData(formatted);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [hours]);

  useEffect(() => {
    if (!latestReading) return;
    const newPoint = {
      time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      Temperature: parseFloat(latestReading.temperature.toFixed(1)),
      Humidity: parseFloat(latestReading.humidity.toFixed(1)),
      Motion: latestReading.motion ? 1 : 0,
      Lux: parseFloat(latestReading.lux.toFixed(0)),
    };
    setData((prev) => [...prev.slice(-99), newPoint]);
  }, [latestReading]);

  if (loading) return <div style={{ height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>Loading telemetry...</div>;

  return (
    <div style={{ height: '250px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#55557a' }} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 10, fill: '#55557a' }} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '11px', color: '#8888aa' }} />
          <Line type="monotone" dataKey="Temperature" stroke="#ef4444" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          <Line type="monotone" dataKey="Humidity" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
