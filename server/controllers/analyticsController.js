const pool = require('../db/pool');

const getEnergyAnalytics = async (req, res) => {
  const { days = 7 } = req.query;
  try {
    const perDevice = await pool.query(`
      SELECT
        d.id,
        d.name,
        d.type,
        r.name AS room_name,
        ROUND(SUM(el.kwh)::numeric, 3) AS total_kwh,
        ROUND(SUM(el.cost_inr)::numeric, 2) AS total_cost_inr
      FROM energy_logs el
      JOIN devices d ON el.device_id = d.id
      LEFT JOIN rooms r ON d.room_id = r.id
      WHERE el.logged_date >= CURRENT_DATE - ($1 || ' days')::interval
      GROUP BY d.id, d.name, d.type, r.name
      ORDER BY total_kwh DESC
    `, [parseInt(days)]);

    const daily = await pool.query(`
      SELECT
        logged_date,
        ROUND(SUM(kwh)::numeric, 3) AS total_kwh,
        ROUND(SUM(cost_inr)::numeric, 2) AS total_cost_inr
      FROM energy_logs
      WHERE logged_date >= CURRENT_DATE - ($1 || ' days')::interval
      GROUP BY logged_date
      ORDER BY logged_date ASC
    `, [parseInt(days)]);

    const summary = await pool.query(`
      SELECT
        ROUND(SUM(kwh)::numeric, 3) AS total_kwh,
        ROUND(SUM(cost_inr)::numeric, 2) AS total_cost_inr,
        ROUND(AVG(kwh)::numeric, 3) AS avg_daily_kwh
      FROM energy_logs
      WHERE logged_date >= CURRENT_DATE - ($1 || ' days')::interval
    `, [parseInt(days)]);

    res.json({
      success: true,
      summary: summary.rows[0],
      perDevice: perDevice.rows,
      daily: daily.rows,
    });
  } catch (err) {
    console.error('[Analytics] getEnergyAnalytics:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getAlerts = async (req, res) => {
  const { resolved } = req.query;
  try {
    let query = `
      SELECT a.*, d.name AS device_name, d.type AS device_type, r.name AS room_name
      FROM alerts a
      LEFT JOIN devices d ON a.device_id = d.id
      LEFT JOIN rooms r ON d.room_id = r.id
    `;
    if (resolved !== undefined) {
      query += ` WHERE a.resolved = $1`;
    }
    query += ' ORDER BY a.created_at DESC LIMIT 50';

    const result = await pool.query(query, resolved !== undefined ? [resolved === 'true'] : []);
    res.json({ success: true, alerts: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const resolveAlert = async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE alerts SET resolved = true, resolved_at = NOW() WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    res.json({ success: true, alert: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getActivityLogs = async (req, res) => {
  const { limit = 30 } = req.query;
  try {
    const result = await pool.query(`
      SELECT al.*, d.name AS device_name, u.name AS user_name, u.avatar AS user_avatar
      FROM activity_logs al
      LEFT JOIN devices d ON al.device_id = d.id
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.created_at DESC
      LIMIT $1
    `, [parseInt(limit)]);
    res.json({ success: true, logs: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const devicesStats = await pool.query(`
      SELECT
        COUNT(*) AS total,
        COUNT(CASE WHEN is_on THEN 1 END) AS active,
        COUNT(CASE WHEN NOT is_on THEN 1 END) AS inactive
      FROM devices
    `);

    const alertsStats = await pool.query(`
      SELECT COUNT(*) AS unresolved_alerts
      FROM alerts WHERE resolved = false
    `);

    const todayEnergy = await pool.query(`
      SELECT
        ROUND(COALESCE(SUM(kwh), 0)::numeric, 2) AS today_kwh,
        ROUND(COALESCE(SUM(cost_inr), 0)::numeric, 2) AS today_cost
      FROM energy_logs WHERE logged_date = CURRENT_DATE
    `);

    const roomsStats = await pool.query(`
      SELECT COUNT(*) AS total_rooms FROM rooms
    `);

    res.json({
      success: true,
      stats: {
        ...devicesStats.rows[0],
        ...alertsStats.rows[0],
        ...todayEnergy.rows[0],
        ...roomsStats.rows[0],
      },
    });
  } catch (err) {
    console.error('[Analytics] getDashboardStats:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getEnergyAnalytics, getAlerts, resolveAlert, getActivityLogs, getDashboardStats };
