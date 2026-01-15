const express = require('express');
const router = express.Router();
const budgetController = require('../controllers/budget.controller');
const { protect } = require('../middleware/auth');
const {
  budgetValidation,
  objectIdValidation,
  validate,
} = require('../middleware/validator');

/**
 * @route   POST /api/budgets
 * @desc    Create new budget
 * @access  Private
 */
router.post(
  '/',
  protect,
  budgetValidation,
  validate,
  budgetController.createBudget
);

/**
 * @route   GET /api/budgets
 * @desc    Get all budgets for current user
 * @access  Private
 */
router.get('/', protect, budgetController.getUserBudgets);

/**
 * @route   GET /api/budgets/overview/all
 * @desc    Get budget overview
 * @access  Private
 */
router.get('/overview/all', protect, budgetController.getBudgetOverview);

/**
 * @route   GET /api/budgets/:id
 * @desc    Get single budget with spending status
 * @access  Private
 */
router.get(
  '/:id',
  protect,
  objectIdValidation('id'),
  validate,
  budgetController.getBudget
);

/**
 * @route   PUT /api/budgets/:id
 * @desc    Update budget
 * @access  Private
 */
router.put(
  '/:id',
  protect,
  objectIdValidation('id'),
  budgetValidation,
  validate,
  budgetController.updateBudget
);

/**
 * @route   DELETE /api/budgets/:id
 * @desc    Delete budget
 * @access  Private
 */
router.delete(
  '/:id',
  protect,
  objectIdValidation('id'),
  validate,
  budgetController.deleteBudget
);

module.exports = router;