const express = require('express');
const router = express.Router({ mergeParams: true });
const db = require('../db');

// Recalculate and update project.progress based on completed milestones
async function syncProgress(projectId) {
  const [[{ count }]] = await db.query(
    'SELECT COUNT(*) AS count FROM project_milestones WHERE project_id = ?',
    [projectId]
  );
  const progress = count * 20;
  await db.query('UPDATE projects SET progress = ? WHERE id = ?', [progress, projectId]);
  return progress;
}

// GET /api/projects/:projectId/milestones
// Returns all 5 milestone statuses + po_items for the project
router.get('/', async (req, res) => {
  try {
    const { projectId } = req.params;
    const [milestones] = await db.query(
      'SELECT * FROM project_milestones WHERE project_id = ? ORDER BY FIELD(tipe,"po_order","kirim_barang","awal_kerja","akhir_kerja","integrasi")',
      [projectId]
    );
    const [poItems] = await db.query(
      'SELECT * FROM po_items WHERE project_id = ? ORDER BY tanggal_order ASC, id ASC',
      [projectId]
    );
    res.json({ milestones, poItems });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PO ITEMS ──────────────────────────────────────────────────────────────────
// These routes MUST be declared before /:tipe to avoid param collision

// GET /api/projects/:projectId/milestones/po-items
router.get('/po-items', async (req, res) => {
  try {
    const { projectId } = req.params;
    const [rows] = await db.query(
      'SELECT * FROM po_items WHERE project_id = ? ORDER BY tanggal_order ASC, id ASC',
      [projectId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects/:projectId/milestones/po-items
router.post('/po-items', async (req, res) => {
  try {
    const { projectId } = req.params;
    const { nama_barang, tanggal_order, keterangan } = req.body;
    if (!nama_barang) return res.status(400).json({ error: 'nama_barang wajib diisi' });
    const [result] = await db.query(
      'INSERT INTO po_items (project_id, nama_barang, tanggal_order, keterangan) VALUES (?, ?, ?, ?)',
      [projectId, nama_barang, tanggal_order || null, keterangan || null]
    );
    res.json({ id: result.insertId, success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/projects/:projectId/milestones/po-items/:itemId
router.put('/po-items/:itemId', async (req, res) => {
  try {
    const { projectId, itemId } = req.params;
    const { nama_barang, tanggal_order, keterangan } = req.body;
    await db.query(
      'UPDATE po_items SET nama_barang = ?, tanggal_order = ?, keterangan = ? WHERE id = ? AND project_id = ?',
      [nama_barang, tanggal_order || null, keterangan || null, itemId, projectId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/projects/:projectId/milestones/po-items/:itemId
router.delete('/po-items/:itemId', async (req, res) => {
  try {
    const { projectId, itemId } = req.params;
    await db.query(
      'DELETE FROM po_items WHERE id = ? AND project_id = ?',
      [itemId, projectId]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── MILESTONE COMPLETE / INCOMPLETE ──────────────────────────────────────────

// POST /api/projects/:projectId/milestones/:tipe/complete
router.post('/:tipe/complete', async (req, res) => {
  try {
    const { projectId, tipe } = req.params;
    const { tanggal_selesai, catatan } = req.body;
    const validTipe = ['po_order','kirim_barang','awal_kerja','akhir_kerja','integrasi'];
    if (!validTipe.includes(tipe)) return res.status(400).json({ error: 'Tipe tidak valid' });

    await db.query(
      `INSERT INTO project_milestones (project_id, tipe, tanggal_selesai, catatan)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE tanggal_selesai = VALUES(tanggal_selesai), catatan = VALUES(catatan)`,
      [projectId, tipe, tanggal_selesai || null, catatan || null]
    );

    const progress = await syncProgress(projectId);
    res.json({ success: true, progress });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/projects/:projectId/milestones/:tipe
router.delete('/:tipe', async (req, res) => {
  try {
    const { projectId, tipe } = req.params;
    await db.query(
      'DELETE FROM project_milestones WHERE project_id = ? AND tipe = ?',
      [projectId, tipe]
    );
    const progress = await syncProgress(projectId);
    res.json({ success: true, progress });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
