const request = require('supertest');
const express = require('express');

jest.mock('../src/config/db', () => ({
  query: jest.fn(),
}));

jest.mock('../src/middleware/authMiddleware', () => ({
  authenticateToken: (req, res, next) => {
    if (req.headers['x-test-auth'] === 'fail') {
      return res.status(401).json({ message: 'Yetkisiz' });
    }
    req.user = { id: 1, role: req.headers['x-test-role'] || 'user' };
    return next();
  },
  authorizeRoles: (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Yetki yok' });
    }
    return next();
  },
}));

const pool = require('../src/config/db');
const internshipRoutes = require('../src/routes/internshipRoutes');

const app = express();
app.use(express.json());
app.use('/api/internships', internshipRoutes);

describe('Internship API Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('1. GET /api/internships returns 200 and paginated list', async () => {
    pool.query
      .mockResolvedValueOnce([[{ total: 1 }]])
      .mockResolvedValueOnce([[{ id: 1, title: 'Backend Staj', company_name: 'Acme' }]]);

    const res = await request(app).get('/api/internships?page=1&limit=6');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('2. GET /api/internships/:id returns 400 on invalid id', async () => {
    const res = await request(app).get('/api/internships/abc');
    expect(res.status).toBe(400);
  });

  test('3. GET /api/internships/:id returns 404 when not found', async () => {
    pool.query.mockResolvedValueOnce([[]]);
    const res = await request(app).get('/api/internships/999');
    expect(res.status).toBe(404);
  });

  test('4. POST /api/internships/custom returns 401 without valid auth', async () => {
    const res = await request(app)
      .post('/api/internships/custom')
      .set('x-test-auth', 'fail')
      .send({ company_name: 'Aliexpress', title: 'Yazilim' });
    expect(res.status).toBe(401);
  });

  test('5. POST /api/internships/custom returns 400 on missing required fields', async () => {
    const res = await request(app)
      .post('/api/internships/custom')
      .send({ company_name: 'Aliexpress' });
    expect(res.status).toBe(400);
  });

  test('6. POST /api/internships/custom creates company & internship (201)', async () => {
    pool.query
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([{ insertId: 10 }])
      .mockResolvedValueOnce([{ insertId: 25 }])
      .mockResolvedValueOnce([[{ id: 25, company_name: 'Aliexpress', title: 'Yazilim', deadline: '2026-12-31' }]]);

    const res = await request(app)
      .post('/api/internships/custom')
      .send({ company_name: 'Aliexpress', title: 'Yazilim', location: 'ISTANBUL' });

    expect(res.status).toBe(201);
    expect(res.body.internship.company_name).toBe('Aliexpress');
  });
});