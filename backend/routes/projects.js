const express = require('express');
const router = express.Router();
const db = require('../db');
const milestoneRoutes = require('./milestones');

// Mount milestone sub-routes BEFORE /:id to avoid param conflict
router.use('/:projectId/milestones', milestoneRoutes);

// GET all projects
router.get('/', async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = 'SELECT * FROM projects';
    const params = [];
    const conditions = [];
    if (status) { conditions.push('status = ?'); params.push(status); }
    if (search) { conditions.push('(nama_project LIKE ? OR klien LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY created_at DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET single project
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Project tidak ditemukan' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create project
router.post('/', async (req, res) => {
  const { nama_project, klien, tanggal_mulai, tanggal_selesai, status, nilai_kontrak, progress, deskripsi } = req.body;
  if (!nama_project || !klien || !tanggal_mulai || !tanggal_selesai) {
    return res.status(400).json({ message: 'Field wajib tidak lengkap' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO projects (nama_project, klien, tanggal_mulai, tanggal_selesai, status, nilai_kontrak, progress, deskripsi) VALUES (?,?,?,?,?,?,?,?)',
      [nama_project, klien, tanggal_mulai, tanggal_selesai, status || 'Pending', nilai_kontrak || 0, progress || 0, deskripsi || '']
    );
    const [newProject] = await db.query('SELECT * FROM projects WHERE id = ?', [result.insertId]);
    res.status(201).json(newProject[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT update project
router.put('/:id', async (req, res) => {
  const { nama_project, klien, tanggal_mulai, tanggal_selesai, status, nilai_kontrak, progress, deskripsi } = req.body;
  try {
    const [check] = await db.query('SELECT id FROM projects WHERE id = ?', [req.params.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Project tidak ditemukan' });
    await db.query(
      'UPDATE projects SET nama_project=?, klien=?, tanggal_mulai=?, tanggal_selesai=?, status=?, nilai_kontrak=?, progress=?, deskripsi=? WHERE id=?',
      [nama_project, klien, tanggal_mulai, tanggal_selesai, status, nilai_kontrak, progress, deskripsi, req.params.id]
    );
    const [updated] = await db.query('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE project
router.delete('/:id', async (req, res) => {
  try {
    const [check] = await db.query('SELECT id FROM projects WHERE id = ?', [req.params.id]);
    if (check.length === 0) return res.status(404).json({ message: 'Project tidak ditemukan' });
    await db.query('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ── PROJECT PROGRESS (manual input) ──────────────────────────────────────────
// GET /api/projects/:id/progress
router.get('/:id/progress', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM project_progress WHERE project_id = ? ORDER BY bulan ASC',
      [req.params.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/projects/:id/progress  (upsert by bulan)
router.post('/:id/progress', async (req, res) => {
  try {
    const { bulan, rencana, aktual, keterangan, milestone_tipe } = req.body;
    if (!bulan || !/^\d{4}-\d{2}-\d{2}$/.test(bulan))
      return res.status(400).json({ error: 'tanggal harus format YYYY-MM-DD' });
    const mtipe = milestone_tipe || '';
    await db.query(
      `INSERT INTO project_progress (project_id, bulan, rencana, aktual, keterangan, milestone_tipe)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rencana = VALUES(rencana), aktual = VALUES(aktual), keterangan = VALUES(keterangan)`,
      [req.params.id, bulan, rencana ?? null, aktual ?? null, keterangan || null, mtipe]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/projects/:id/progress/:entryId
router.delete('/:id/progress/:entryId', async (req, res) => {
  try {
    await db.query(
      'DELETE FROM project_progress WHERE id = ? AND project_id = ?',
      [req.params.entryId, req.params.id]
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET project summary (financial)
router.get('/:id/summary', async (req, res) => {
  try {
    const [masuk] = await db.query(
      'SELECT COALESCE(SUM(jumlah), 0) as total FROM transactions WHERE project_id = ? AND tipe = "masuk"',
      [req.params.id]
    );
    const [keluar] = await db.query(
      'SELECT COALESCE(SUM(jumlah), 0) as total FROM transactions WHERE project_id = ? AND tipe = "keluar"',
      [req.params.id]
    );
    const totalMasuk = parseFloat(masuk[0].total);
    const totalKeluar = parseFloat(keluar[0].total);
    res.json({ totalMasuk, totalKeluar, saldo: totalMasuk - totalKeluar });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
