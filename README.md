# SmartNest – Smart Home Automation Platform

IoT-based smart home automation platform for monitoring, controlling, and automating connected devices with real-time telemetry, energy analytics, and role-based access.

---

## Overview

SmartNest is a full-stack smart home automation platform that enables users to monitor connected devices, execute automation scenes, and analyze energy consumption through a centralized dashboard. The system simulates IoT-enabled devices and sensor telemetry while providing real-time updates using WebSockets.

The project was built to explore real-time application architecture, workflow automation, and scalable backend development using modern web technologies.

---

## Tech Stack

### Frontend

* React.js

### Backend

* Node.js
* Express.js

### Database

* PostgreSQL

### Real-Time Communication

* Socket.io

### DevOps

* Docker

---

## Core Features

* Smart device and room management
* Automation scenes for device orchestration
* Real-time sensor telemetry and monitoring
* Live device synchronization using Socket.io
* Energy consumption analytics dashboard
* Smart lock management and activity logging
* JWT-based authentication with role-based access
* IoT simulation engine for sensor data generation

---

## System Flow

Device Control → Sensor Telemetry → PostgreSQL Storage → Automation Engine → Analytics Dashboard → Real-Time Updates

---

## Setup

### Clone Repository

```bash
git clone https://github.com/krishfr/smartnest.git
cd smartnest
```

### Install Frontend Dependencies

```bash
cd client
npm install
```

### Install Backend Dependencies

```bash
cd ../server
npm install
```

### Environment Variables

```bash
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=smartnest
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_jwt_secret
```

---

## Run Locally

```bash
docker-compose up --build
```

---

## Access Application

Frontend

```text
http://localhost:3000
```

Backend API

```text
http://localhost:5000/api
```

---

## Use Cases

* Smart home automation platforms
* IoT device monitoring systems
* Real-time operational dashboards
* Energy management applications
* Connected home ecosystems

---

## Key Learnings

* Building scalable REST APIs with Node.js and Express.js
* Implementing real-time communication using Socket.io
* Designing relational databases with PostgreSQL
* Developing responsive dashboards using React.js
* Containerizing applications with Docker for deployment

---

## Future Enhancements

* MQTT integration for physical IoT devices
* Voice assistant integration
* Mobile application support
* Predictive device maintenance using AI
* AWS cloud deployment with CI/CD

---

## Author

**Krish Chaudhari**
