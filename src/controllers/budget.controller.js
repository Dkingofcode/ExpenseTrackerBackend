const Budget = require('../models/Budget');
const Expense = require('../models/Expense');
const logger = require('../utils/logger');

/**
 * @desc    Create new budget
 * @route   POST /api/budgets
 * @access  Private
 */
exports.createBudget = async (req, res, next) => {
  try {
    const budget = await Budget.create({
      ...req.body,
      user: req.user.id,
    });

    logger.info(`Budget created: ${budget._id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      data: { budget },
    });
  } catch (error) {
    logger.error(`Create budget error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get all budgets for current user
 * @route   GET /api/budgets
 * @access  Private
 */
exports.getUserBudgets = async (req, res, next) => {
  try {
    const { category, period, isActive } = req.query;

    const query = { user: req.user.id };
    if (category) query.category = category;
    if (period) query.period = period;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const budgets = await Budget.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: { budgets },
    });
  } catch (error) {
    logger.error(`Get budgets error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get single budget with spending status
 * @route   GET /api/budgets/:id
 * @access  Private
 */
exports.getBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    // Calculate spending for this budget
    const query = {
      user: req.user.id,
      date: {
        $gte: budget.startDate,
        $lte: budget.endDate,
      },
    };

    if (budget.category !== 'Total') {
      query.category = budget.category;
    }

    const expenses = await Expense.find(query);
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const remaining = budget.amount - totalSpent;
    const percentageUsed = (totalSpent / budget.amount) * 100;

    res.status(200).json({
      success: true,
      data: {
        budget,
        spending: {
          total: totalSpent,
          remaining,
          percentageUsed: percentageUsed.toFixed(2),
          isExceeded: totalSpent >= budget.amount,
          shouldAlert: percentageUsed >= budget.alertThreshold,
        },
      },
    });
  } catch (error) {
    logger.error(`Get budget error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Update budget
 * @route   PUT /api/budgets/:id
 * @access  Private
 */
exports.updateBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    logger.info(`Budget updated: ${budget._id}`);

    res.status(200).json({
      success: true,
      message: 'Budget updated successfully',
      data: { budget },
    });
  } catch (error) {
    logger.error(`Update budget error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Delete budget
 * @route   DELETE /api/budgets/:id
 * @access  Private
 */
exports.deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    logger.info(`Budget deleted: ${budget._id}`);

    res.status(200).json({
      success: true,
      message: 'Budget deleted successfully',
    });
  } catch (error) {
    logger.error(`Delete budget error: ${error.message}`);
    next(error);
  }
};

/**
 * @desc    Get budget overview (all budgets with spending)
 * @route   GET /api/budgets/overview/all
 * @access  Private
 */
exports.getBudgetOverview = async (req, res, next) => {
  try {
    const budgets = await Budget.find({
      user: req.user.id,
      isActive: true,
    });

    const overview = await Promise.all(
      budgets.map(async (budget) => {
        const query = {
          user: req.user.id,
          date: {
            $gte: budget.startDate,
            $lte: budget.endDate,
          },
        };

        if (budget.category !== 'Total') {
          query.category = budget.category;
        }

        const expenses = await Expense.find(query);
        const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const percentageUsed = (totalSpent / budget.amount) * 100;

        return {
          budget: budget.toObject(),
          spent: totalSpent,
          remaining: budget.amount - totalSpent,
          percentageUsed: percentageUsed.toFixed(2),
          isExceeded: totalSpent >= budget.amount,
          shouldAlert: percentageUsed >= budget.alertThreshold,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: { overview },
    });
  } catch (error) {
    logger.error(`Get budget overview error: ${error.message}`);
    next(error);
  }
};