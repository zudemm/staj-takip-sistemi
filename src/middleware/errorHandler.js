function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({ message: 'Bu kayıt zaten mevcut.' });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ message: 'İlişkili kayıt bulunamadı.' });
  }

  return res.status(err.status || 500).json({
    message: err.message || 'Sunucu hatası oluştu.',
  });
}

module.exports = errorHandler;