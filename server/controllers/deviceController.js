const pool = require('../db/pool');

const getAllDevices = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT d.*, r.name AS room_name, r.icon AS room_icon
      FROM devices d
      LEFT JOIN rooms r ON d.room_id = r.id
      ORDER BY r.name, d.name
    `);
    res.json({ success: true, devices: result.rows });
  } catch (err) {
    console.error('[Devices] getAllDevices:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDeviceById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.*, r.name AS room_name, r.icon AS room_icon
       FROM devices d LEFT JOIN rooms r ON d.room_id = r.id
       WHERE d.id = $1`,
      [req.params.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }
    res.json({ success: true, device: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const toggleDevice = async (req, res) => {
  const { id } = req.params;
  try {
    const current = await pool.query('SELECT * FROM devices WHERE id = $1', [id]);
    if (!current.rows[0]) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }
    const newState = !current.rows[0].is_on;
    const result = await pool.query(
      'UPDATE devices SET is_on = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [newState, id]
    );
    await pool.query(
      `INSERT INTO activity_logs (device_id, user_id, action, details, source)
       VALUES ($1, $2, $3, $4, 'user')`,
      [id, req.user.id, newState ? 'DEVICE_ON' : 'DEVICE_OFF', JSON.stringify({ device_name: current.rows[0].name })]
    );
    res.json({ success: true, device: result.rows[0] });
  } catch (err) {
    console.error('[Devices] toggleDevice:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateDevice = async (req, res) => {
  const { id } = req.params;
  const { brightness, temperature, is_on } = req.body;
  try {
    const updates = [];
    const values = [];
    let idx = 1;

    if (brightness !== undefined) { updates.push(`brightness = $${idx++}`); values.push(brightness); }
    if (temperature !== undefined) { updates.push(`temperature = $${idx++}`); values.push(temperature); }
    if (is_on !== undefined) { updates.push(`is_on = $${idx++}`); values.push(is_on); }
    updates.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query(
      `UPDATE devices SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );

    if (!result.rows[0]) {
      return res.status(404).json({ success: false, message: 'Device not found' });
    }

    await pool.query(
      `INSERT INTO activity_logs (device_id, user_id, action, details, source)
       VALUES ($1, $2, 'DEVICE_UPDATED', $3, 'user')`,
      [id, req.user.id, JSON.stringify(req.body)]
    );

    res.json({ success: true, device: result.rows[0] });
  } catch (err) {
    console.error('[Devices] updateDevice:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDevicesByRoom = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT d.*, r.name AS room_name, r.icon AS room_icon
      FROM devices d
      LEFT JOIN rooms r ON d.room_id = r.id
      WHERE d.room_id = $1
      ORDER BY d.name
    `, [req.params.roomId]);
    res.json({ success: true, devices: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllDevices, getDeviceById, toggleDevice, updateDevice, getDevicesByRoom };
