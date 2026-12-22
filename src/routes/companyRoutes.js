const express = require('express');
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { companyValidation } = require('../validators/validators');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const params = [];
    let whereSql = '';
    if (search) {
      whereSql = ' WHERE name LIKE ? OR sector LIKE ? OR city LIKE ?';
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM companies${whereSql}`, params);
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT id, name, sector, city, website, created_at FROM companies${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return res.status(200).json({
      data: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/', authenticateToken, authorizeRoles('admin'), companyValidation, async (req, res, next) => {
  try {
    const { name, sector, city, website } = req.body;
    const [result] = await pool.query(
      'INSERT INTO companies (name, sector, city, website) VALUES (?, ?, ?, ?)',
      [name, sector, city, website || null]
    );
    const [rows] = await pool.query('SELECT * FROM companies WHERE id = ?', [result.insertId]);
    return res.status(201).json({ company: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const companyId = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(companyId) || companyId <= 0) {
      return res.status(400).json({ message: 'Geçersiz firma ID.' });
    }
    const [result] = await pool.query('DELETE FROM companies WHERE id = ?', [companyId]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Firma bulunamadı.' });
    return res.status(200).json({ message: 'Firma silindi.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;