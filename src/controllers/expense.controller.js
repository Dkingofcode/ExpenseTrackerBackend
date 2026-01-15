const Expense = require('../models/Expense');
const User = require('../models/User');
const logger = require('../utils/logger');

/**
 * @desc    Create new expense
 * @route   POST /api/expenses
 * @access  Private
 */
exports.createExpense = async (req, res, next) => {
  try {
    const expense = await Expense.create({
      ...req.body,
      user: req.user.id,
    });

    logger.info(`Expense created: ${expense._id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Expense created successfully',
      data: { expense },
    });
  } catch (error) {
    logger.error(`Create expense error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get all expenses for current user
 * @route   GET /api/expenses
 * @access  Private
 */
exports.getUserExpenses = async (req, res, next) => {
  try {
    const {
      category,
      paymentMethod,
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sortBy = 'date',
      order = 'desc',
    } = req.query;

    // Build query
    const query = { user: req.user.id };

    if (category) query.category = category;
    if (paymentMethod) query.paymentMethod = paymentMethod;
    
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    } else if (startDate) {
      query.date = { $gte: new Date(startDate) };
    } else if (endDate) {
      query.date = { $lte: new Date(endDate) };
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: order === 'desc' ? -1 : 1 };

    // Execute query
    const expenses = await Expense.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Expense.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        expenses,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    logger.error(`Get expenses error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get single expense
 * @route   GET /api/expenses/:id
 * @access  Private
 */
exports.getExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found',
      });
    }

    res.status(200).json({
      success: true,
      data: { expense },
    });
  } catch (error) {
    logger.error(`Get expense error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Update expense
 * @route   PUT /api/expenses/:id
 * @access  Private
 */
exports.updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found',
      });
    }

    logger.info(`Expense updated: ${expense._id}`);

    res.status(200).json({
      success: true,
      message: 'Expense updated successfully',
      data: { expense },
    });
  } catch (error) {
    logger.error(`Update expense error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Delete expense
 * @route   DELETE /api/expenses/:id
 * @access  Private
 */
exports.deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found',
      });
    }

    logger.info(`Expense deleted: ${expense._id}`);

    res.status(200).json({
      success: true,
      message: 'Expense deleted successfully',
    });
  } catch (error) {
    logger.error(`Delete expense error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get expenses summary
 * @route   GET /api/expenses/summary/stats
 * @access  Private
 */
exports.getExpensesSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    // Get total expenses
    const totalData = await Expense.getTotalExpenses(
      req.user.id,
      startDate,
      endDate
    );

    // Get expenses by category
    const categoryData = await Expense.getExpensesByCategory(
      req.user.id,
      startDate,
      endDate
    );

    res.status(200).json({
      success: true,
      data: {
        total: totalData.total,
        count: totalData.count,
        average: totalData.count > 0 ? totalData.total / totalData.count : 0,
        byCategory: categoryData,
      },
    });
  } catch (error) {
    logger.error(`Get summary error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get monthly expenses trend
 * @route   GET /api/expenses/trends/monthly
 * @access  Private
 */
exports.getMonthlyTrend = async (req, res, next) => {
  try {
    const { year } = req.query;
    const selectedYear = year ? parseInt(year) : new Date().getFullYear();

    const trend = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: {
            $gte: new Date(`${selectedYear}-01-01`),
            $lt: new Date(`${selectedYear + 1}-01-01`),
          },
        },
      },
      {
        $group: {
          _id: { $month: '$date' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: { year: selectedYear, trend },
    });
  } catch (error) {
    logger.error(`Get monthly trend error: ${error.message}`);
    next(error);
  }
};