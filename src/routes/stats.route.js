const express = require('express');
const router = express.Router();
const statsController = require('../controllers/stats.controller');
const { protect } = require('../middleware/auth');
const { dateRangeValidation, validate } = require('../middleware/validator');

/**
 * @route   GET /api/stats/summary
 * @desc    Get comprehensive statistics
 * @access  Private
 */
router.get(
  '/summary',
  protect,
  dateRangeValidation,
  validate,
  statsController.getStats
);

/**
 * @route   GET /api/stats/daily-trend
 * @desc    Get daily spending trend
 * @access  Private
 */
router.get('/daily-trend', protect, statsController.getDailyTrend);

/**
 * @route   GET /api/stats/top-categories
 * @desc    Get top spending categories
 * @access  Private
 */
router.get(
  '/top-categories',
  protect,
  dateRangeValidation,
  validate,
  statsController.getTopCategories
);

/**
 * @route   GET /api/stats/compare
 * @desc    Compare spending between periods
 * @access  Private
 */
router.get('/compare', protect, statsController.comparePeriods);

module.exports = router;