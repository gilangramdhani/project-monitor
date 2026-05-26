const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../db');

// GET all users
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, nama, email, role, status, created_at FROM users ORDER BY id');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST create user
router.post('/', async (req, res) => {
  const { nama, email, password, role, status } = req.body;
  if (!nama || !email || !password) {
    return res.status(400).json({ message: 'Field wajib tidak lengkap' });
  }
  try {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ message: 'Email sudah terdaftar' });
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (nama, email, password, role, status) VALUES (?,?,?,?,?)',
      [nama, email, hashed, role || 'Viewer', status || 'Aktif']
    );
    res.status(201).json({ id: result.insertId, nama, email, role: role || 'Viewer', status: status || 'Aktif' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT update user
router.put('/:id', async (req, res) => {
  const { nama, email, role, status, password } = req.body;
  try {
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      await db.query('UPDATE users SET nama=?, email=?, role=?, status=?, password=? WHERE id=?', [nama, email, role, status, hashed, req.params.id]);
    } else {
      await db.query('UPDATE users SET nama=?, email=?, role=?, status=? WHERE id=?', [nama, email, role, status, req.params.id]);
    }
    const [updated] = await db.query('SELECT id, nama, email, role, status FROM users WHERE id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE user
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PATCH toggle status
router.patch('/:id/toggle-status', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT status FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'User tidak ditemukan' });
    const newStatus = rows[0].status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    await db.query('UPDATE users SET status = ? WHERE id = ?', [newStatus, req.params.id]);
    res.json({ status: newStatus });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
