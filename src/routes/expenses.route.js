const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expense.controller');
const { protect } = require('../middleware/auth');
const {
  expenseValidation,
  objectIdValidation,
  dateRangeValidation,
  validate,
} = require('../middleware/validator');

/**
 * @route   POST /api/expenses
 * @desc    Create new expense
 * @access  Private
 */
router.post(
  '/',
  protect,
  expenseValidation,
  validate,
  expenseController.createExpense
);

/**
 * @route   GET /api/expenses
 * @desc    Get all expenses for current user
 * @access  Private
 */
router.get('/', protect, expenseController.getUserExpenses);

/**
 * @route   GET /api/expenses/summary/stats
 * @desc    Get expenses summary
 * @access  Private
 */
router.get(
  '/summary/stats',
  protect,
  dateRangeValidation,
  validate,
  expenseController.getExpensesSummary
);

/**
 * @route   GET /api/expenses/trends/monthly
 * @desc    Get monthly expenses trend
 * @access  Private
 */
router.get('/trends/monthly', protect, expenseController.getMonthlyTrend);

/**
 * @route   GET /api/expenses/:id
 * @desc    Get single expense
 * @access  Private
 */
router.get(
  '/:id',
  protect,
  objectIdValidation('id'),
  validate,
  expenseController.getExpense
);

/**
 * @route   PUT /api/expenses/:id
 * @desc    Update expense
 * @access  Private
 */
router.put(
  '/:id',
  protect,
  objectIdValidation('id'),
  expenseValidation,
  validate,
  expenseController.updateExpense
);

/**
 * @route   DELETE /api/expenses/:id
 * @desc    Delete expense
 * @access  Private
 */
router.delete(
  '/:id',
  protect,
  objectIdValidation('id'),
  validate,
  expenseController.deleteExpense
);

module.exports = router;