const authMiddleware = require('../middleware/authMiddleware');
const express = require('express');
const router = express.Router();
const { addExpense, getExpenses, updateExpense, deleteExpense, getExpenseSummary, getMonthlyExpenseSummary, getExpenseSummaryByCategory } = require('../controller/expenseController');

router.use(authMiddleware);
router.get('/', getExpenses);
router.post('/', addExpense);
router.get('/summary', getExpenseSummary);
router.get('/monthly-summary', getMonthlyExpenseSummary);
router.get('/category-summary', getExpenseSummaryByCategory);
router.patch('/:id', updateExpense);
router.delete('/:id', deleteExpense);
module.exports = router;


