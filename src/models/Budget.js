const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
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
      ],
    },
    amount: {
      type: Number,
      required: [true, 'Budget amount is required'],
      min: [0, 'Budget amount must be positive'],
    },
    period: {
      type: String,
      enum: ['weekly', 'monthly', 'yearly'],
      default: 'monthly',
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    alertThreshold: {
      type: Number,
      default: 80,
      min: 0,
      max: 100,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to prevent duplicate budgets
budgetSchema.index({ user: 1, category: 1, period: 1, startDate: 1 }, { unique: true });

// Method to check if budget is exceeded
budgetSchema.methods.isExceeded = async function (spent) {
  return spent >= this.amount;
};

// Method to check if alert threshold is reached
budgetSchema.methods.shouldAlert = async function (spent) {
  const percentage = (spent / this.amount) * 100;
  return percentage >= this.alertThreshold;
};

module.exports = mongoose.model('Budget', budgetSchema);