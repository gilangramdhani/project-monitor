const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all transactions (optionally by project)
router.get('/', async (req, res) => {
  try {
    const { project_id } = req.query;
    let query = `SELECT t.*, p.nama_project FROM transactions t 
                 JOIN projects p ON t.project_id = p.id`;
    const params = [];
    if (project_id) { query += ' WHERE t.project_id = ?'; params.push(project_id); }
    query += ' ORDER BY t.tanggal DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET monthly chart data for a project
router.get('/chart/:project_id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT bulan, tahun,
        SUM(CASE WHEN tipe='masuk' THEN jumlah ELSE 0 END) as masuk,
        SUM(CASE WHEN tipe='keluar' THEN jumlah ELSE 0 END) as keluar
       FROM transactions WHERE project_id = ?
       GROUP BY tahun, bulan ORDER BY tahun, bulan`,
      [req.params.project_id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET dashboard chart (all projects comparison)
router.get('/dashboard/overview', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.nama_project,
        SUM(CASE WHEN t.tipe='masuk' THEN t.jumlah ELSE 0 END) as masuk,
        SUM(CASE WHEN t.tipe='keluar' THEN t.jumlah ELSE 0 END) as keluar
       FROM projects p LEFT JOIN transactions t ON p.id = t.project_id
       GROUP BY p.id, p.nama_project ORDER BY p.id`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create transaction
router.post('/', async (req, res) => {
  const { project_id, tipe, jumlah, keterangan, bulan, tahun, tanggal } = req.body;
  if (!project_id || !tipe || !jumlah || !tanggal) {
    return res.status(400).json({ message: 'Field wajib tidak lengkap' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO transactions (project_id, tipe, jumlah, keterangan, bulan, tahun, tanggal) VALUES (?,?,?,?,?,?,?)',
      [project_id, tipe, jumlah, keterangan || '', bulan || new Date(tanggal).getMonth() + 1, tahun || new Date(tanggal).getFullYear(), tanggal]
    );
    const [newTx] = await db.query('SELECT * FROM transactions WHERE id = ?', [result.insertId]);
    res.status(201).json(newTx[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT update transaction
router.put('/:id', async (req, res) => {
  const { tipe, jumlah, keterangan, bulan, tahun, tanggal } = req.body;
  try {
    await db.query(
      'UPDATE transactions SET tipe=?, jumlah=?, keterangan=?, bulan=?, tahun=?, tanggal=? WHERE id=?',
      [tipe, jumlah, keterangan, bulan, tahun, tanggal, req.params.id]
    );
    const [updated] = await db.query('SELECT * FROM transactions WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE transaction
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM transactions WHERE id = ?', [req.params.id]);
    res.json({ message: 'Transaksi berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
