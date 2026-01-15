const express = require('express');
const Expense = require('../models/Expense');


exports.createExpense = async (req, res) => {
    try{
        const expense = await Expense.create({
            ...req.body,
            user: req.user.id,
        });
        res.status(201).json(expense);
    }catch(err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getUserExpenses = async (req, res) => {
    const { category, startDate, endDate } = req.query;

    const query = { user: req.user.id };

    if(category) query.category = category;
    if (startDate && endDate) {
        query.date = { $gte: startDate, $lte: endDate };
    }

    const expenses = await Expense.find(query).sort({ date: -1 });
    res.json(expenses);
};


exports.updateExpense = async (req, res) => {
   const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    req.body,
    { new: true }
   );

   if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
   }
   res.json(expense);
};

exports.deleteExpense = async (req, res) => {
    const expense = await Expense.findOneAndDelete({
        _id: req.params.id,
        user: req.user.id,
    });

    if (!expense) {
        return res.status(404).json({ message: 'Expense not found' });
    }

    res.json({ message: 'Expense Deleted' });
}


module.exports = router;