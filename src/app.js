const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const companyRoutes = require('./routes/companyRoutes');
const internshipRoutes = require('./routes/internshipRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Statik ön yüz dosyaları (bir sonraki adımda oluşturacağız)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Sağlık kontrolü
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', project: 'Staj Başvuru Takip Sistemi' });
});

// REST API rotaları
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);

// Merkezi hata yakalayıcı
app.use(errorHandler);

module.exports = app;