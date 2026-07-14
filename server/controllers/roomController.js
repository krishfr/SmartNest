const pool = require('../db/pool');

const getAllRooms = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*,
        COUNT(d.id) AS device_count,
        COUNT(CASE WHEN d.is_on THEN 1 END) AS active_count
      FROM rooms r
      LEFT JOIN devices d ON r.id = d.room_id
      GROUP BY r.id
      ORDER BY r.floor, r.name
    `);
    res.json({ success: true, rooms: result.rows });
  } catch (err) {
    console.error('[Rooms] getAllRooms:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllRooms };
