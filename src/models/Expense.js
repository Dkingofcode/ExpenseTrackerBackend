// models/Expense.js

const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        amount: { type: Number, required: true },
        category: {
            type: String,
            enum: ['Food', 'Transport', 'Rent', 'Utilities', 'Entertainment', 'Other'],
            required: true,
        },
        description: { type: String },
        paymentMethod: {
            type: String,
            enum: ['Cash', 'Card', 'Transfer'],
            default: 'Cash',
        },
        date: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Expense', ExpenseSchema);