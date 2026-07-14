# 🏠 SmartNest — IoT Device Control & Automation Platform

> Enterprise-grade smart home automation dashboard with real-time telemetry, device orchestration, automation scenes, energy analytics, and smart lock management.

[![Node.js](https://img.shields.io/badge/Node.js-20-green)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)](https://postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue)](https://docker.com)

---

## 🚀 Quick Start (Docker)

```bash
git clone https://github.com/yourusername/smartnest.git
cd smartnest
docker-compose up --build
```

- **Dashboard:** http://localhost:3000  
- **API:** http://localhost:5000/api  
- **Health:** http://localhost:5000/health

**Demo credentials:**
| Email | Password | Role |
|-------|----------|------|
| admin@smartnest.io | Admin@1234 | Admin |
| priya@smartnest.io | password | User |

---

## 🏗️ Architecture

```
smartnest/
├── client/          # React 18 + Tailwind CSS + Recharts + Socket.io-client
├── server/          # Node.js + Express + PostgreSQL + Socket.io
│   ├── controllers/ # Business logic per domain
│   ├── routes/      # Express API routes
│   ├── middleware/  # JWT auth
│   ├── services/    # IoT simulator (setInterval telemetry engine)
│   └── db/          # Pool + schema.sql with seed data
└── docker-compose.yml
```

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Real-time Dashboard** | Live device status, sensor readings, active alerts |
| **Device Control** | Toggle, dim, set temperature — 16 devices across 6 rooms |
| **Room Management** | Per-room device grouping and control |
| **Automation Scenes** | Batch device orchestration (Good Morning, Sleep, Away, etc.) |
| **Smart Locks** | AirLock status, lock/unlock, access monitoring |
| **Sensor Telemetry** | Motion, temperature, humidity, lux — live charts |
| **Energy Analytics** | Per-device kWh + INR cost, 30-day trends |
| **Activity Log** | Full audit trail of all device and scene actions |
| **Live Alerts** | Real-time anomaly detection and notifications |
| **JWT Auth** | Secure login with role-based access |
| **IoT Simulator** | Realistic sensor data engine using sinusoidal + noise model |
| **Socket.io** | WebSocket push for instant device state sync |

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/devices` | List all devices |
| PUT | `/api/devices/:id/toggle` | Toggle device on/off |
| PUT | `/api/devices/:id` | Update brightness/temperature |
| GET | `/api/rooms` | Rooms with device counts |
| GET | `/api/sensors/live` | Latest sensor readings |
| GET | `/api/sensors/history` | Historical telemetry |
| GET | `/api/scenes` | List automation scenes |
| POST | `/api/scenes/:id/activate` | Execute scene |
| GET | `/api/analytics/energy` | Energy consumption data |
| GET | `/api/alerts` | Alert feed |
| GET | `/api/activity` | Activity log |
| GET | `/api/dashboard/stats` | Summary statistics |

---

## 🛠️ Local Development (without Docker)

```bash
# PostgreSQL must be running locally
# Server
cd server && cp .env.example .env
# Edit .env: set DB_HOST=localhost
npm install && node index.js

# Client
cd client && cp .env.example .env
# Edit .env: REACT_APP_API_URL=http://localhost:5000/api
npm install && npm start
```

---

## ☁️ Deployment

### Render.com (Free tier)
1. Create PostgreSQL database on Render → copy connection string
2. Deploy `server/` as Web Service → set env vars from `.env.example`
3. Deploy `client/` as Static Site → set `REACT_APP_API_URL` to server URL
4. Set `REACT_APP_SOCKET_URL` to server URL

### AWS EC2
```bash
scp -r smartnest/ ec2-user@<IP>:~/
ssh ec2-user@<IP>
cd smartnest && docker-compose up -d --build
# Open ports 3000 and 5000 in security group
```

---

## 📊 Tech Stack

**Frontend:** React 18, Tailwind CSS, Recharts, Socket.io-client, Axios, React Router v6  
**Backend:** Node.js 20, Express.js, PostgreSQL 15, Socket.io, JWT, bcryptjs  
**DevOps:** Docker, Docker Compose, Nginx (reverse proxy + SPA routing)  
**IoT Engine:** setInterval-based telemetry with sinusoidal temperature model + anomaly detection

---

## 🔑 IoT Simulation Engine

The `server/services/iotSimulator.js` generates realistic sensor telemetry every 10 seconds:

- **Temperature:** sinusoidal base (22–30°C) + gaussian noise
- **Humidity:** inverse-phase sinusoid (45–75%)
- **Motion:** probability-based, higher at night = alerts
- **Lux:** zero at night, sun-arc curve during day
- **Energy:** per-device accumulation every 60s

In production, replace the simulator with an MQTT broker listener.

---

## 📁 Database Schema

`users` · `rooms` · `devices` · `sensor_readings` · `scenes` · `scene_actions` · `activity_logs` · `alerts` · `energy_logs`

Pre-seeded with 6 rooms, 16 devices, 6 scenes, 7 days of sensor history, 30 days of energy data.

---

*Built for smart home automation engineering roles. Aligned with IoT device ecosystems.*
