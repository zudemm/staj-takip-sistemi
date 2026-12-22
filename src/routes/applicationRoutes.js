const express = require('express');
const pool = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');
const { applicationValidation, statusValidation } = require('../validators/validators');

const router = express.Router();

router.post('/', authenticateToken, applicationValidation, async (req, res, next) => {
  try {
    const { internship_id, notes } = req.body;
    const [internships] = await pool.query('SELECT id FROM internships WHERE id = ?', [internship_id]);
    if (internships.length === 0) return res.status(404).json({ message: 'Başvurulan ilan bulunamadı.' });

    const [existing] = await pool.query(
      'SELECT id FROM applications WHERE internship_id = ? AND student_id = ?',
      [internship_id, req.user.id]
    );
    if (existing.length > 0) return res.status(400).json({ message: 'Bu ilana zaten başvurdunuz.' });

    const [result] = await pool.query(
      `INSERT INTO applications (internship_id, student_id, status, notes) VALUES (?, ?, 'pending', ?)`,
      [internship_id, req.user.id, notes || null]
    );
    const [rows] = await pool.query(
      `SELECT a.*, i.title AS internship_title, c.name AS company_name
       FROM applications a
       JOIN internships i ON i.id = a.internship_id
       JOIN companies c ON c.id = i.company_id WHERE a.id = ?`,
      [result.insertId]
    );
    return res.status(201).json({ application: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, i.title AS internship_title, i.location, i.deadline, c.name AS company_name
       FROM applications a
       JOIN internships i ON i.id = a.internship_id
       JOIN companies c ON c.id = i.company_id
       WHERE a.student_id = ? ORDER BY a.applied_at DESC`,
      [req.user.id]
    );
    return res.status(200).json({ data: rows });
  } catch (err) {
    return next(err);
  }
});

router.get('/', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const status = (req.query.status || '').trim();
    const params = [];
    let whereSql = '';
    if (['pending', 'interview', 'accepted', 'rejected'].includes(status)) {
      whereSql = ' WHERE a.status = ?';
      params.push(status);
    }
    const [rows] = await pool.query(
      `SELECT a.*, u.name AS student_name, u.email AS student_email, u.department,
              i.title AS internship_title, c.name AS company_name
       FROM applications a
       JOIN users u ON u.id = a.student_id
       JOIN internships i ON i.id = a.internship_id
       JOIN companies c ON c.id = i.company_id${whereSql}
       ORDER BY a.applied_at DESC`,
      params
    );
    return res.status(200).json({ data: rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id/status', authenticateToken, authorizeRoles('admin'), statusValidation, async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const [result] = await pool.query('UPDATE applications SET status = ? WHERE id = ?', [req.body.status, id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Başvuru bulunamadı.' });
    const [rows] = await pool.query('SELECT * FROM applications WHERE id = ?', [id]);
    return res.status(200).json({ application: rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const id = Number.parseInt(req.params.id, 10);
    const [rows] = await pool.query('SELECT student_id FROM applications WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Başvuru bulunamadı.' });
    if (req.user.role !== 'admin' && rows[0].student_id !== req.user.id) {
      return res.status(403).json({ message: 'Bu başvuruyu silme yetkiniz yok.' });
    }
    await pool.query('DELETE FROM applications WHERE id = ?', [id]);
    return res.status(200).json({ message: 'Başvuru silindi.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;