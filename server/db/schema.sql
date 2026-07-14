-- SmartNest Database Schema

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin','user')),
  avatar VARCHAR(10) DEFAULT '🏠',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(10) NOT NULL,
  floor INT DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Devices table
CREATE TABLE IF NOT EXISTS devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('light','fan','ac','lock','sensor','switch','curtain','ir_blaster')),
  room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
  is_on BOOLEAN DEFAULT FALSE,
  brightness INT DEFAULT 100 CHECK (brightness BETWEEN 0 AND 100),
  temperature FLOAT DEFAULT 24.0,
  battery_level INT DEFAULT 100 CHECK (battery_level BETWEEN 0 AND 100),
  firmware_version VARCHAR(20) DEFAULT '1.0.0',
  mac_address VARCHAR(20) UNIQUE,
  ip_address VARCHAR(15),
  signal_strength INT DEFAULT -55,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sensor readings
CREATE TABLE IF NOT EXISTS sensor_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  temperature FLOAT,
  humidity FLOAT,
  motion BOOLEAN DEFAULT FALSE,
  lux FLOAT,
  co2 FLOAT,
  recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scenes
CREATE TABLE IF NOT EXISTS scenes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon VARCHAR(10) NOT NULL,
  color VARCHAR(20) DEFAULT '#10b981',
  trigger_type VARCHAR(20) DEFAULT 'manual' CHECK (trigger_type IN ('manual','schedule','sensor')),
  schedule_time VARCHAR(10),
  is_active BOOLEAN DEFAULT TRUE,
  last_activated TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Scene actions
CREATE TABLE IF NOT EXISTS scene_actions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scene_id UUID REFERENCES scenes(id) ON DELETE CASCADE,
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  action VARCHAR(20) NOT NULL CHECK (action IN ('on','off','dim','set_temp')),
  value INT DEFAULT 100,
  delay_ms INT DEFAULT 0,
  sequence_order INT DEFAULT 1
);

-- Activity logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  details JSONB DEFAULT '{}',
  source VARCHAR(20) DEFAULT 'user' CHECK (source IN ('user','scene','automation','system')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
  type VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  severity VARCHAR(20) DEFAULT 'info' CHECK (severity IN ('info','warning','critical')),
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Energy logs
CREATE TABLE IF NOT EXISTS energy_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  kwh FLOAT NOT NULL DEFAULT 0,
  cost_inr FLOAT NOT NULL DEFAULT 0,
  logged_date DATE DEFAULT CURRENT_DATE,
  logged_hour INT DEFAULT EXTRACT(HOUR FROM NOW()),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sensor_readings_device ON sensor_readings(device_id);
CREATE INDEX IF NOT EXISTS idx_sensor_readings_time ON sensor_readings(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_device ON activity_logs(device_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_time ON activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_energy_logs_device ON energy_logs(device_id);
CREATE INDEX IF NOT EXISTS idx_energy_logs_date ON energy_logs(logged_date DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_resolved ON alerts(resolved);

-- =====================
-- SEED DATA
-- =====================

-- Admin user (password: Admin@1234)
INSERT INTO users (id, name, email, password, role, avatar) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Krish Chaudhari', 'admin@smartnest.io', '$2b$10$a.ngDQThPqjf/HTUBlQ51uahnUOeAZ31wDsjyAEg9n85ET7m59tHS', 'admin', '👨‍💻'),
  ('a0000000-0000-0000-0000-000000000002', 'Priya Sharma', 'priya@smartnest.io', '$2b$10$ELRQ5gg1YSzJGgrHvM3zAeMF1kG58eyEx5noM6GCB8wTtIDqkEjee', 'user', '👩')
ON CONFLICT DO NOTHING;

-- Rooms
INSERT INTO rooms (id, name, icon, floor) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Living Room', '🛋️', 1),
  ('b0000000-0000-0000-0000-000000000002', 'Master Bedroom', '🛏️', 1),
  ('b0000000-0000-0000-0000-000000000003', 'Kitchen', '🍳', 1),
  ('b0000000-0000-0000-0000-000000000004', 'Entrance', '🚪', 1),
  ('b0000000-0000-0000-0000-000000000005', 'Study Room', '📚', 2),
  ('b0000000-0000-0000-0000-000000000006', 'Balcony', '🌿', 2)
ON CONFLICT DO NOTHING;

-- Devices
INSERT INTO devices (id, name, type, room_id, is_on, brightness, temperature, mac_address, ip_address) VALUES
  ('c0000000-0000-0000-0000-000000000001', 'Main Chandelier', 'light', 'b0000000-0000-0000-0000-000000000001', true, 80, 24.0, 'AA:BB:CC:DD:01:01', '192.168.1.101'),
  ('c0000000-0000-0000-0000-000000000002', 'Ceiling Fan', 'fan', 'b0000000-0000-0000-0000-000000000001', true, 60, 24.0, 'AA:BB:CC:DD:01:02', '192.168.1.102'),
  ('c0000000-0000-0000-0000-000000000003', 'Smart AC', 'ac', 'b0000000-0000-0000-0000-000000000001', false, 100, 22.0, 'AA:BB:CC:DD:01:03', '192.168.1.103'),
  ('c0000000-0000-0000-0000-000000000004', 'AirTouch Panel', 'switch', 'b0000000-0000-0000-0000-000000000001', true, 100, 24.0, 'AA:BB:CC:DD:01:04', '192.168.1.104'),
  ('c0000000-0000-0000-0000-000000000005', 'Bedroom Light', 'light', 'b0000000-0000-0000-0000-000000000002', false, 40, 24.0, 'AA:BB:CC:DD:02:01', '192.168.1.111'),
  ('c0000000-0000-0000-0000-000000000006', 'Bedroom Fan', 'fan', 'b0000000-0000-0000-0000-000000000002', true, 50, 24.0, 'AA:BB:CC:DD:02:02', '192.168.1.112'),
  ('c0000000-0000-0000-0000-000000000007', 'Bedroom AC', 'ac', 'b0000000-0000-0000-0000-000000000002', true, 100, 20.0, 'AA:BB:CC:DD:02:03', '192.168.1.113'),
  ('c0000000-0000-0000-0000-000000000008', 'Smart Curtain', 'curtain', 'b0000000-0000-0000-0000-000000000002', false, 0, 24.0, 'AA:BB:CC:DD:02:04', '192.168.1.114'),
  ('c0000000-0000-0000-0000-000000000009', 'Kitchen Light', 'light', 'b0000000-0000-0000-0000-000000000003', true, 100, 24.0, 'AA:BB:CC:DD:03:01', '192.168.1.121'),
  ('c0000000-0000-0000-0000-000000000010', 'Kitchen Exhaust', 'fan', 'b0000000-0000-0000-0000-000000000003', false, 70, 24.0, 'AA:BB:CC:DD:03:02', '192.168.1.122'),
  ('c0000000-0000-0000-0000-000000000011', 'AirLock Pro', 'lock', 'b0000000-0000-0000-0000-000000000004', false, 100, 24.0, 'AA:BB:CC:DD:04:01', '192.168.1.131'),
  ('c0000000-0000-0000-0000-000000000012', 'Motion Sensor', 'sensor', 'b0000000-0000-0000-0000-000000000004', true, 100, 24.0, 'AA:BB:CC:DD:04:02', '192.168.1.132'),
  ('c0000000-0000-0000-0000-000000000013', 'Study Light', 'light', 'b0000000-0000-0000-0000-000000000005', true, 90, 24.0, 'AA:BB:CC:DD:05:01', '192.168.1.141'),
  ('c0000000-0000-0000-0000-000000000014', 'IR Blaster', 'ir_blaster', 'b0000000-0000-0000-0000-000000000005', true, 100, 24.0, 'AA:BB:CC:DD:05:02', '192.168.1.142'),
  ('c0000000-0000-0000-0000-000000000015', 'Balcony Light', 'light', 'b0000000-0000-0000-0000-000000000006', false, 100, 24.0, 'AA:BB:CC:DD:06:01', '192.168.1.151'),
  ('c0000000-0000-0000-0000-000000000016', 'AirSensor 360', 'sensor', 'b0000000-0000-0000-0000-000000000006', true, 100, 24.0, 'AA:BB:CC:DD:06:02', '192.168.1.152')
ON CONFLICT DO NOTHING;

-- Scenes
INSERT INTO scenes (id, name, description, icon, color, trigger_type) VALUES
  ('d0000000-0000-0000-0000-000000000001', 'Good Morning', 'Gradually turn on lights and set AC to 24°C', '🌅', '#f59e0b', 'manual'),
  ('d0000000-0000-0000-0000-000000000002', 'Movie Night', 'Dim lights, close curtains, lower fan', '🎬', '#8b5cf6', 'manual'),
  ('d0000000-0000-0000-0000-000000000003', 'Away Mode', 'Turn off all devices, lock doors, enable sensors', '🔒', '#ef4444', 'manual'),
  ('d0000000-0000-0000-0000-000000000004', 'Sleep Mode', 'Turn off lights, set AC to 20°C, close curtains', '🌙', '#3b82f6', 'manual'),
  ('d0000000-0000-0000-0000-000000000005', 'Party Mode', 'Turn on all lights at full brightness', '🎉', '#ec4899', 'manual'),
  ('d0000000-0000-0000-0000-000000000006', 'Energy Saver', 'Reduce all brightness by 50%, fan at low speed', '⚡', '#10b981', 'manual')
ON CONFLICT DO NOTHING;

-- Scene actions
INSERT INTO scene_actions (scene_id, device_id, action, value, sequence_order) VALUES
  ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'on', 60, 1),
  ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000005', 'on', 40, 2),
  ('d0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000007', 'on', 100, 3),
  ('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001', 'dim', 20, 1),
  ('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000008', 'on', 100, 2),
  ('d0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'dim', 30, 3),
  ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000011', 'off', 100, 1),
  ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000001', 'off', 0, 2),
  ('d0000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000003', 'off', 0, 3),
  ('d0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000005', 'off', 0, 1),
  ('d0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000007', 'on', 100, 2),
  ('d0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000008', 'on', 100, 3),
  ('d0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000001', 'on', 100, 1),
  ('d0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000005', 'on', 100, 2),
  ('d0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000015', 'on', 100, 3),
  ('d0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000001', 'dim', 50, 1),
  ('d0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000002', 'dim', 40, 2),
  ('d0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000003', 'off', 0, 3)
ON CONFLICT DO NOTHING;

-- Historical sensor readings (last 7 days, every hour)
INSERT INTO sensor_readings (device_id, temperature, humidity, motion, lux, co2, recorded_at)
SELECT
  'c0000000-0000-0000-0000-000000000012',
  22 + 6 * sin(extract(hour FROM ts) * 3.14159 / 12) + (random() * 2 - 1),
  55 + 10 * cos(extract(hour FROM ts) * 3.14159 / 12) + (random() * 5),
  random() > 0.7,
  CASE WHEN extract(hour FROM ts) BETWEEN 7 AND 19 THEN 200 + random() * 600 ELSE random() * 10 END,
  400 + random() * 200,
  ts
FROM generate_series(
  NOW() - INTERVAL '7 days',
  NOW(),
  INTERVAL '1 hour'
) AS ts
ON CONFLICT DO NOTHING;

-- Historical energy data (last 30 days)
INSERT INTO energy_logs (device_id, kwh, cost_inr, logged_date)
SELECT
  device_id,
  ROUND((0.05 + random() * 0.5)::numeric, 3),
  ROUND(((0.05 + random() * 0.5) * 8.5)::numeric, 2),
  (CURRENT_DATE - (n || ' days')::interval)::date
FROM
  (SELECT unnest(ARRAY[
    'c0000000-0000-0000-0000-000000000001',
    'c0000000-0000-0000-0000-000000000002',
    'c0000000-0000-0000-0000-000000000003',
    'c0000000-0000-0000-0000-000000000005',
    'c0000000-0000-0000-0000-000000000007',
    'c0000000-0000-0000-0000-000000000009'
  ]::uuid[]) AS device_id) AS devices,
  generate_series(0, 29) AS n
ON CONFLICT DO NOTHING;

-- Initial alerts
INSERT INTO alerts (device_id, type, message, severity, resolved) VALUES
  ('c0000000-0000-0000-0000-000000000003', 'OVER_TEMP', 'AC unit temperature exceeded 30°C threshold', 'warning', false),
  ('c0000000-0000-0000-0000-000000000011', 'LOW_BATTERY', 'AirLock battery below 20%', 'critical', false),
  ('c0000000-0000-0000-0000-000000000012', 'MOTION_DETECTED', 'Motion detected at entrance at 02:15 AM', 'warning', false),
  ('c0000000-0000-0000-0000-000000000016', 'SENSOR_OFFLINE', 'Balcony sensor went offline briefly', 'info', true)
ON CONFLICT DO NOTHING;
