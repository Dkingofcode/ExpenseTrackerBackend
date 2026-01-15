const express = require('express');
const Expense = require("../models/Expense");

exports.getStats = async (req, res) => {
    const summary = await Expense.aggregate([
        { $match: { user: req.user._id } },
        {
            $group: {
                _id: "$category",
                total: { $sum: "$amount" },
            },
        },
    ]);

    res.json(summary);
};

