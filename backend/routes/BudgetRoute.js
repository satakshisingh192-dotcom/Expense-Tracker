const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { addBudget, getBudgets, updateBudget, deleteBudget, getBudgetSummary } = require('../controller/BudgetController');
router.use(authMiddleware);
router.get('/', getBudgets);
router.post('/', addBudget);
router.put('/:id', updateBudget);
router.delete('/:id', deleteBudget);
router.get('/summary', getBudgetSummary);

module.exports = router;