const { body, validationResult } = require('express-validator');

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Geçersiz giriş verisi.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
}

const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Ad soyad en az 2 karakter olmalı.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Geçerli bir e-posta girin.'),
  body('password').isLength({ min: 6 }).withMessage('Şifre en az 6 karakter olmalı.'),
  body('department').optional({ nullable: true }).trim().isLength({ max: 100 }),
  handleValidationErrors,
];

const loginValidation = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Geçerli bir e-posta girin.'),
  body('password').notEmpty().withMessage('Şifre zorunludur.'),
  handleValidationErrors,
];

const companyValidation = [
  body('name').trim().isLength({ min: 2, max: 150 }).withMessage('Firma adı zorunlu.'),
  body('sector').trim().isLength({ min: 2, max: 100 }).withMessage('Sektör zorunlu.'),
  body('city').trim().isLength({ min: 2, max: 100 }).withMessage('Şehir zorunlu.'),
  body('website').optional({ nullable: true, checkFalsy: true }).trim().isURL().withMessage('Geçerli URL girin.'),
  handleValidationErrors,
];

const internshipValidation = [
  body('company_id').isInt({ min: 1 }).withMessage('Geçerli firma seçin.'),
  body('title').trim().isLength({ min: 3, max: 150 }).withMessage('İlan başlığı en az 3 karakter olmalı.'),
  body('description').trim().isLength({ min: 10 }).withMessage('Açıklama en az 10 karakter olmalı.'),
  body('location').trim().isLength({ min: 2, max: 100 }).withMessage('Konum zorunlu.'),
  body('deadline').isISO8601().withMessage('Son başvuru tarihi YYYY-MM-DD formatında olmalı.'),
  handleValidationErrors,
];

const applicationValidation = [
  body('internship_id').isInt({ min: 1 }).withMessage('Geçerli ilan seçin.'),
  body('notes').optional({ nullable: true }).trim().isLength({ max: 1000 }),
  handleValidationErrors,
];

const statusValidation = [
  body('status')
    .isIn(['pending', 'interview', 'accepted', 'rejected'])
    .withMessage('Geçersiz başvuru durumu.'),
  handleValidationErrors,
];

module.exports = {
  registerValidation,
  loginValidation,
  companyValidation,
  internshipValidation,
  applicationValidation,
  statusValidation,
};