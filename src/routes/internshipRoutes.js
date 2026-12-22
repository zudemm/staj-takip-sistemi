const express = require('express');
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { internshipValidation } = require('../validators/validators');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const location = (req.query.location || '').trim();
    const companyId = req.query.company_id ? Number.parseInt(req.query.company_id, 10) : null;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 6));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (search) {
      conditions.push('(i.title LIKE ? OR i.description LIKE ? OR c.name LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    if (location) {
      conditions.push('i.location LIKE ?');
      params.push(`%${location}%`);
    }
    if (companyId && Number.isInteger(companyId) && companyId > 0) {
      conditions.push('i.company_id = ?');
      params.push(companyId);
    }

    const whereSql = conditions.length > 0 ? ` WHERE ${conditions.join(' AND ')}` : '';
    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM internships i JOIN companies c ON c.id = i.company_id${whereSql}`,
      params
    );
    const total = countRows[0].total;

    const [rows] = await pool.query(
      `SELECT i.id, i.company_id, c.name AS company_name, c.sector AS company_sector,
              i.title, i.description, i.location, i.deadline, i.created_by, i.created_at
       FROM internships i JOIN companies c ON c.id = i.company_id${whereSql}
       ORDER BY i.deadline ASC, i.id DESC LIMIT ? OFFSET ?`,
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

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'Geçersiz ilan ID.' });
    const [rows] = await pool.query(
      `SELECT i.*, c.name AS company_name, c.sector AS company_sector, c.city AS company_city
       FROM internships i JOIN companies c ON c.id = i.company_id WHERE i.id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'İlan bulunamadı.' });
    return res.status(200).json({ internship: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.post('/', authenticateToken, authorizeRoles('admin'), internshipValidation, async (req, res, next) => {
  try {
    const { company_id, title, description, location, deadline } = req.body;
    const [companies] = await pool.query('SELECT id FROM companies WHERE id = ?', [company_id]);
    if (companies.length === 0) return res.status(404).json({ message: 'Seçilen firma bulunamadı.' });

    const [result] = await pool.query(
      `INSERT INTO internships (company_id, title, description, location, deadline, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [company_id, title, description, location, deadline, req.user.id]
    );
    const [rows] = await pool.query(
      `SELECT i.*, c.name AS company_name FROM internships i JOIN companies c ON c.id = i.company_id WHERE i.id = ?`,
      [result.insertId]
    );
    return res.status(201).json({ internship: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', authenticateToken, authorizeRoles('admin'), internshipValidation, async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const { company_id, title, description, location, deadline } = req.body;
    const [result] = await pool.query(
      `UPDATE internships SET company_id = ?, title = ?, description = ?, location = ?, deadline = ? WHERE id = ?`,
      [company_id, title, description, location, deadline, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'İlan bulunamadı.' });
    const [rows] = await pool.query(
      `SELECT i.*, c.name AS company_name FROM internships i JOIN companies c ON c.id = i.company_id WHERE i.id = ?`,
      [id]
    );
    return res.status(200).json({ internship: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const [result] = await pool.query('DELETE FROM internships WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'İlan bulunamadı.' });
    return res.status(200).json({ message: 'İlan silindi.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;