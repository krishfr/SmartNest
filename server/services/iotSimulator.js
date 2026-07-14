const pool = require('../db/pool');

const SENSOR_DEVICE_IDS = [
  'c0000000-0000-0000-0000-000000000012',
  'c0000000-0000-0000-0000-000000000016',
];

let simulatorInterval = null;
let energyInterval = null;
let tickCount = 0;

function sineWave(tick, period, min, max) {
  return min + ((max - min) / 2) * (1 + Math.sin((tick * 2 * Math.PI) / period));
}

function jitter(value, range) {
  return value + (Math.random() * range * 2 - range);
}

async function generateSensorReading(io) {
  tickCount++;
  const hour = new Date().getHours();
  const isDaytime = hour >= 7 && hour <= 19;

  for (const deviceId of SENSOR_DEVICE_IDS) {
    try {
      const temperature = jitter(sineWave(hour, 24, 22, 30), 0.5);
      const humidity = jitter(sineWave(hour, 24, 45, 75), 2);
      const motion = Math.random() > (isDaytime ? 0.6 : 0.85);
      const lux = isDaytime
        ? jitter(sineWave(hour - 7, 12, 100, 800), 50)
        : jitter(5, 3);
      const co2 = jitter(400 + (motion ? 50 : 0), 20);

      await pool.query(
        `INSERT INTO sensor_readings (device_id, temperature, humidity, motion, lux, co2)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [deviceId, temperature.toFixed(2), humidity.toFixed(2), motion, lux.toFixed(1), co2.toFixed(1)]
      );

      const reading = { deviceId, temperature, humidity, motion, lux, co2, timestamp: new Date() };

      if (io) io.emit('sensor:reading', reading);

      // Generate alerts on anomalies
      if (temperature > 29) {
        await pool.query(
          `INSERT INTO alerts (device_id, type, message, severity)
           VALUES ($1, 'OVER_TEMP', $2, 'warning')`,
          [deviceId, `Temperature spike detected: ${temperature.toFixed(1)}°C`]
        );
        if (io) io.emit('alert:new', { type: 'OVER_TEMP', severity: 'warning', message: `Temperature: ${temperature.toFixed(1)}°C`, deviceId });
      }

      if (motion && !isDaytime) {
        await pool.query(
          `INSERT INTO alerts (device_id, type, message, severity)
           VALUES ($1, 'MOTION_DETECTED', $2, 'critical')`,
          [deviceId, `Motion detected at odd hour: ${new Date().toLocaleTimeString()}`]
        );
        if (io) io.emit('alert:new', { type: 'MOTION_DETECTED', severity: 'critical', message: `Motion detected at ${new Date().toLocaleTimeString()}`, deviceId });
      }
    } catch (err) {
      console.error('[IoT Simulator] Error inserting sensor reading:', err.message);
    }
  }

  // Randomly toggle a non-critical device to simulate activity
  if (tickCount % 6 === 0) {
    try {
      const deviceIds = [
        'c0000000-0000-0000-0000-000000000002',
        'c0000000-0000-0000-0000-000000000006',
        'c0000000-0000-0000-0000-000000000010',
      ];
      const randomDevice = deviceIds[Math.floor(Math.random() * deviceIds.length)];
      const result = await pool.query(
        'UPDATE devices SET is_on = NOT is_on, updated_at = NOW() WHERE id = $1 RETURNING *',
        [randomDevice]
      );
      if (result.rows[0] && io) {
        io.emit('device:update', result.rows[0]);
        await pool.query(
          `INSERT INTO activity_logs (device_id, action, details, source)
           VALUES ($1, $2, $3, 'automation')`,
          [randomDevice, result.rows[0].is_on ? 'DEVICE_ON' : 'DEVICE_OFF', JSON.stringify({ reason: 'automation_trigger' })]
        );
      }
    } catch (err) {
      console.error('[IoT Simulator] Auto-toggle error:', err.message);
    }
  }
}

async function generateEnergyLogs() {
  const deviceIds = [
    'c0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000002',
    'c0000000-0000-0000-0000-000000000003',
    'c0000000-0000-0000-0000-000000000005',
    'c0000000-0000-0000-0000-000000000007',
    'c0000000-0000-0000-0000-000000000009',
  ];

  const today = new Date().toISOString().split('T')[0];

  for (const deviceId of deviceIds) {
    try {
      const kwh = parseFloat((0.02 + Math.random() * 0.08).toFixed(4));
      const cost = parseFloat((kwh * 8.5).toFixed(2));

      const existing = await pool.query(
        'SELECT id FROM energy_logs WHERE device_id = $1 AND logged_date = $2 LIMIT 1',
        [deviceId, today]
      );

      if (existing.rows.length > 0) {
        await pool.query(
          'UPDATE energy_logs SET kwh = kwh + $1, cost_inr = cost_inr + $2 WHERE device_id = $3 AND logged_date = $4',
          [kwh, cost, deviceId, today]
        );
      } else {
        await pool.query(
          'INSERT INTO energy_logs (device_id, kwh, cost_inr, logged_date) VALUES ($1, $2, $3, $4)',
          [deviceId, kwh, cost, today]
        );
      }
    } catch (err) {
      console.error('[IoT Simulator] Energy log error:', err.message);
    }
  }
}

function startSimulator(io) {
  console.log('[IoT Simulator] Starting telemetry simulation...');

  // Sensor readings every 10 seconds
  simulatorInterval = setInterval(() => generateSensorReading(io), 10000);

  // Energy logs every 60 seconds
  energyInterval = setInterval(() => generateEnergyLogs(), 60000);

  // Initial run
  generateSensorReading(io);
}

function stopSimulator() {
  if (simulatorInterval) clearInterval(simulatorInterval);
  if (energyInterval) clearInterval(energyInterval);
  console.log('[IoT Simulator] Stopped');
}

module.exports = { startSimulator, stopSimulator };
