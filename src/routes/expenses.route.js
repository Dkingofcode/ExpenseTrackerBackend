// routes/expenses.js
const express = require('express');
const Expense = require('../models/Expense');
const auth = require("../middleware/auth");

const router = express.Router();

router.post('/', createExpense);
router.get("/", getUserExpenses);
router.put("/:id", updateExpenses);
router.delete("/:id", deleteExpense);

module.exports = router;