const { body, param, query, validationResult } = require('express-validator');

/**
 * Validation result handler
 */
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

/**
 * Registration validation rules
 */
exports.registerValidation = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),

  body('currency')
    .optional()
    .isIn(['USD', 'EUR', 'GBP', 'NGN', 'INR', 'CAD', 'AUD'])
    .withMessage('Invalid currency'),
];

/**
 * Login validation rules
 */
exports.loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password').notEmpty().withMessage('Password is required'),
];

/**
 * Change password validation rules
 */
exports.changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

/**
 * Expense validation rules
 */
exports.expenseValidation = [
  body('amount')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be greater than 0'),

  body('category')
    .isIn([
      'Food',
      'Transport',
      'Rent',
      'Utilities',
      'Entertainment',
      'Healthcare',
      'Shopping',
      'Education',
      'Travel',
      'Investment',
      'Other',
    ])
    .withMessage('Invalid category'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('paymentMethod')
    .optional()
    .isIn(['Cash', 'Card', 'Bank Transfer', 'Mobile Payment', 'Other'])
    .withMessage('Invalid payment method'),

  body('date')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format'),
];

/**
 * Budget validation rules
 */
exports.budgetValidation = [
  body('category')
    .isIn([
      'Food',
      'Transport',
      'Rent',
      'Utilities',
      'Entertainment',
      'Healthcare',
      'Shopping',
      'Education',
      'Travel',
      'Investment',
      'Other',
      'Total',
    ])
    .withMessage('Invalid category'),

  body('amount')
    .isFloat({ min: 0 })
    .withMessage('Budget amount must be positive'),

  body('period')
    .isIn(['weekly', 'monthly', 'yearly'])
    .withMessage('Invalid period'),

  body('startDate')
    .isISO8601()
    .withMessage('Invalid start date format'),

  body('endDate')
    .isISO8601()
    .withMessage('Invalid end date format'),
];

/**
 * MongoDB ObjectId validation
 */
exports.objectIdValidation = (paramName) => [
  param(paramName).isMongoId().withMessage('Invalid ID format'),
];

/**
 * Date range validation
 */
exports.dateRangeValidation = [
  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid start date format'),

  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid end date format'),
];