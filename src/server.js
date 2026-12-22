require('dotenv').config();
const app = require('./app');
const pool = require('./config/db');

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log('MySQL bağlantısı başarılı.');

    app.listen(PORT, () => {
      console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
    });
  } catch (err) {
    console.error('MySQL bağlantı hatası:', err.message);
    process.exit(1);
  }
}

startServer();