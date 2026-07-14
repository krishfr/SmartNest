const pool = require('../db/pool');

const getLiveSensors = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT DISTINCT ON (device_id)
        sr.*,
        d.name AS device_name,
        d.type AS device_type,
        r.name AS room_name
      FROM sensor_readings sr
      JOIN devices d ON sr.device_id = d.id
      LEFT JOIN rooms r ON d.room_id = r.id
      ORDER BY device_id, recorded_at DESC
    `);
    res.json({ success: true, readings: result.rows });
  } catch (err) {
    console.error('[Sensors] getLiveSensors:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getSensorHistory = async (req, res) => {
  const { device_id, hours = 24 } = req.query;
  try {
    let query = `
      SELECT sr.*, d.name AS device_name
      FROM sensor_readings sr
      JOIN devices d ON sr.device_id = d.id
      WHERE sr.recorded_at >= NOW() - INTERVAL '${parseInt(hours)} hours'
    `;
    const values = [];
    if (device_id) {
      query += ` AND sr.device_id = $1`;
      values.push(device_id);
    }
    query += ` ORDER BY sr.recorded_at ASC LIMIT 500`;

    const result = await pool.query(query, values);
    res.json({ success: true, history: result.rows });
  } catch (err) {
    console.error('[Sensors] getSensorHistory:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getLiveSensors, getSensorHistory };
