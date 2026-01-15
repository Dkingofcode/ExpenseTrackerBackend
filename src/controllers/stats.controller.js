const Expense = require('../models/Expense');
const logger = require('../utils/logger');

/**
 * @desc    Get comprehensive statistics
 * @route   GET /api/stats/summary
 * @access  Private
 */
exports.getStats = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    const matchQuery = { user: req.user._id };

    if (startDate && endDate) {
      matchQuery.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Category breakdown
    const categoryBreakdown = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Payment method breakdown
    const paymentMethodBreakdown = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$paymentMethod',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Overall totals
    const overallStats = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: '$amount' },
          totalExpenses: { $sum: 1 },
          averageExpense: { $avg: '$amount' },
          minExpense: { $min: '$amount' },
          maxExpense: { $max: '$amount' },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        overall: overallStats[0] || {
          totalAmount: 0,
          totalExpenses: 0,
          averageExpense: 0,
          minExpense: 0,
          maxExpense: 0,
        },
        byCategory: categoryBreakdown,
        byPaymentMethod: paymentMethodBreakdown,
      },
    });
  } catch (error) {
    logger.error(`Get stats error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get daily spending trend
 * @route   GET /api/stats/daily-trend
 * @access  Private
 */
exports.getDailyTrend = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required',
      });
    }

    const dailyTrend = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: {
            $gte: new Date(startDate),
            $lte: new Date(endDate),
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$date' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: { trend: dailyTrend },
    });
  } catch (error) {
    logger.error(`Get daily trend error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get top spending categories
 * @route   GET /api/stats/top-categories
 * @access  Private
 */
exports.getTopCategories = async (req, res, next) => {
  try {
    const { limit = 5, startDate, endDate } = req.query;

    const matchQuery = { user: req.user._id };

    if (startDate && endDate) {
      matchQuery.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const topCategories = await Expense.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          percentage: { $sum: '$amount' },
        },
      },
      { $sort: { total: -1 } },
      { $limit: parseInt(limit) },
    ]);

    // Calculate total for percentage
    const totalSpent = topCategories.reduce((sum, cat) => sum + cat.total, 0);

    const categoriesWithPercentage = topCategories.map((cat) => ({
      ...cat,
      percentage: totalSpent > 0 ? ((cat.total / totalSpent) * 100).toFixed(2) : 0,
    }));

    res.status(200).json({
      success: true,
      data: {
        categories: categoriesWithPercentage,
        totalSpent,
      },
    });
  } catch (error) {
    logger.error(`Get top categories error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Compare spending between periods
 * @route   GET /api/stats/compare
 * @access  Private
 */
exports.comparePeriods = async (req, res, next) => {
  try {
    const {
      period1Start,
      period1End,
      period2Start,
      period2End,
    } = req.query;

    if (!period1Start || !period1End || !period2Start || !period2End) {
      return res.status(400).json({
        success: false,
        message: 'All period dates are required',
      });
    }

    const period1Stats = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: {
            $gte: new Date(period1Start),
            $lte: new Date(period1End),
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' },
        },
      },
    ]);

    const period2Stats = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: {
            $gte: new Date(period2Start),
            $lte: new Date(period2End),
          },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          average: { $avg: '$amount' },
        },
      },
    ]);

    const period1 = period1Stats[0] || { total: 0, count: 0, average: 0 };
    const period2 = period2Stats[0] || { total: 0, count: 0, average: 0 };

    const difference = {
      total: period2.total - period1.total,
      count: period2.count - period1.count,
      average: period2.average - period1.average,
      percentageChange:
        period1.total > 0
          ? (((period2.total - period1.total) / period1.total) * 100).toFixed(2)
          : 0,
    };

    res.status(200).json({
      success: true,
      data: {
        period1,
        period2,
        difference,
      },
    });
  } catch (error) {
    logger.error(`Compare periods error: ${error.message}`);
    next(error);
  }
};