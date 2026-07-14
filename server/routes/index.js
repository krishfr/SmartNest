const express = require('express');
const router = express.Router();
const { login, getMe } = require('../controllers/authController');
const { getAllDevices, getDeviceById, toggleDevice, updateDevice, getDevicesByRoom } = require('../controllers/deviceController');
const { getAllRooms } = require('../controllers/roomController');
const { getLiveSensors, getSensorHistory } = require('../controllers/sensorController');
const { getAllScenes, activateScene } = require('../controllers/sceneController');
const { getEnergyAnalytics, getAlerts, resolveAlert, getActivityLogs, getDashboardStats } = require('../controllers/analyticsController');
const { authenticate, requireAdmin } = require('../middleware/auth');

// Auth
router.post('/auth/login', login);
router.get('/auth/me', authenticate, getMe);

// Dashboard
router.get('/dashboard/stats', authenticate, getDashboardStats);

// Devices
router.get('/devices', authenticate, getAllDevices);
router.get('/devices/:id', authenticate, getDeviceById);
router.put('/devices/:id/toggle', authenticate, toggleDevice);
router.put('/devices/:id', authenticate, updateDevice);
router.get('/rooms/:roomId/devices', authenticate, getDevicesByRoom);

// Rooms
router.get('/rooms', authenticate, getAllRooms);

// Sensors
router.get('/sensors/live', authenticate, getLiveSensors);
router.get('/sensors/history', authenticate, getSensorHistory);

// Scenes
router.get('/scenes', authenticate, getAllScenes);
router.post('/scenes/:id/activate', authenticate, activateScene);

// Analytics & Alerts
router.get('/analytics/energy', authenticate, getEnergyAnalytics);
router.get('/alerts', authenticate, getAlerts);
router.put('/alerts/:id/resolve', authenticate, resolveAlert);
router.get('/activity', authenticate, getActivityLogs);

module.exports = router;
