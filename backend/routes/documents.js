const express = require('express');
const router = express.Router();
const db = require('../db');

// GET all documents
router.get('/', async (req, res) => {
  try {
    const { project_id } = req.query;
    let query = `SELECT d.*, p.nama_project FROM documents d JOIN projects p ON d.project_id = p.id`;
    const params = [];
    if (project_id) { query += ' WHERE d.project_id = ?'; params.push(project_id); }
    query += ' ORDER BY d.tanggal_upload DESC';
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create document
router.post('/', async (req, res) => {
  const { nama_file, project_id, tipe, ukuran, tanggal_upload } = req.body;
  if (!nama_file || !project_id) {
    return res.status(400).json({ message: 'Field wajib tidak lengkap' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO documents (nama_file, project_id, tipe, ukuran, tanggal_upload) VALUES (?,?,?,?,?)',
      [nama_file, project_id, tipe || 'OTHER', ukuran || '-', tanggal_upload || new Date().toISOString().split('T')[0]]
    );
    const [newDoc] = await db.query(
      'SELECT d.*, p.nama_project FROM documents d JOIN projects p ON d.project_id = p.id WHERE d.id = ?',
      [result.insertId]
    );
    res.status(201).json(newDoc[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT update document
router.put('/:id', async (req, res) => {
  const { nama_file, project_id, tipe, ukuran, tanggal_upload } = req.body;
  try {
    await db.query(
      'UPDATE documents SET nama_file=?, project_id=?, tipe=?, ukuran=?, tanggal_upload=? WHERE id=?',
      [nama_file, project_id, tipe, ukuran, tanggal_upload, req.params.id]
    );
    const [updated] = await db.query(
      'SELECT d.*, p.nama_project FROM documents d JOIN projects p ON d.project_id = p.id WHERE d.id = ?',
      [req.params.id]
    );
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE document
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM documents WHERE id = ?', [req.params.id]);
    res.json({ message: 'Dokumen berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
