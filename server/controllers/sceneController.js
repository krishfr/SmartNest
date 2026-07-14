const pool = require('../db/pool');

const getAllScenes = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*,
        COUNT(sa.id) AS action_count
      FROM scenes s
      LEFT JOIN scene_actions sa ON s.id = sa.scene_id
      GROUP BY s.id
      ORDER BY s.name
    `);
    res.json({ success: true, scenes: result.rows });
  } catch (err) {
    console.error('[Scenes] getAllScenes:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const activateScene = async (req, res) => {
  const { id } = req.params;
  const io = req.app.get('io');

  try {
    const sceneResult = await pool.query('SELECT * FROM scenes WHERE id = $1', [id]);
    if (!sceneResult.rows[0]) {
      return res.status(404).json({ success: false, message: 'Scene not found' });
    }
    const scene = sceneResult.rows[0];

    const actionsResult = await pool.query(
      'SELECT * FROM scene_actions WHERE scene_id = $1 ORDER BY sequence_order',
      [id]
    );

    const updatedDevices = [];
    for (const action of actionsResult.rows) {
      let updateQuery = '';
      let values = [];

      if (action.action === 'on') {
        updateQuery = 'UPDATE devices SET is_on = true, brightness = $1, updated_at = NOW() WHERE id = $2 RETURNING *';
        values = [action.value, action.device_id];
      } else if (action.action === 'off') {
        updateQuery = 'UPDATE devices SET is_on = false, updated_at = NOW() WHERE id = $1 RETURNING *';
        values = [action.device_id];
      } else if (action.action === 'dim') {
        updateQuery = 'UPDATE devices SET is_on = true, brightness = $1, updated_at = NOW() WHERE id = $2 RETURNING *';
        values = [action.value, action.device_id];
      } else if (action.action === 'set_temp') {
        updateQuery = 'UPDATE devices SET temperature = $1, updated_at = NOW() WHERE id = $2 RETURNING *';
        values = [action.value, action.device_id];
      }

      if (updateQuery) {
        const deviceResult = await pool.query(updateQuery, values);
        if (deviceResult.rows[0]) {
          updatedDevices.push(deviceResult.rows[0]);
          if (io) io.emit('device:update', deviceResult.rows[0]);
        }
      }
    }

    await pool.query('UPDATE scenes SET last_activated = NOW() WHERE id = $1', [id]);

    await pool.query(
      `INSERT INTO activity_logs (user_id, action, details, source)
       VALUES ($1, 'SCENE_ACTIVATED', $2, 'user')`,
      [req.user.id, JSON.stringify({ scene_name: scene.name, scene_id: id, devices_updated: updatedDevices.length })]
    );

    if (io) io.emit('scene:activated', { scene, updatedDevices });

    res.json({ success: true, scene, updatedDevices, message: `Scene "${scene.name}" activated successfully` });
  } catch (err) {
    console.error('[Scenes] activateScene:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getAllScenes, activateScene };
