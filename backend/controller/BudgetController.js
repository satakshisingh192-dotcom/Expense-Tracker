const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const addBudget = async (req, res) => {
  try {
    const { category, amount, month, year } = req.body;
    const existingBudget = await Budget.findOne({ user: req.user.id, month, year, category });
    if (existingBudget) {
      return res.status(400).json({ message: 'Budget already exists for this month and year' });
    }
    const newBudget = await Budget.create({
      user: req.user.id,
      category,
      amount,
      month,
      year
    });
    res.status(201).json({ message: 'Budget added successfully', budget: newBudget });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

const getBudgets = async (req, res) => {
  try {
    const budget = await Budget.find({ user: req.user.id });
    res.status(200).json({ budgets: budget });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}
const updateBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, amount, month, year } = req.body;
    const budget = await Budget.findOneAndUpdate({ user: req.user.id, _id: id }, { category, amount, month, year }, { new: true });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }
    res.status(200).json({ budget });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}
const deleteBudget = async (req, res) => {
  try {
    const { id } = req.params;
    const budget = await Budget.findOneAndDelete({ user: req.user.id, _id: id });
    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }
    res.status(200).json({ message: 'Budget deleted successfully' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

const getBudgetSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    let budget = await Budget.find({
      user: req.user.id, month: Number(month), year: Number(year)

    });
    const transactions = await Transaction.find({
      user: req.user.id, type: 'expense',
      date: {
        $gte: new Date(Number(year), Number(month) - 1, 1),
        $lt: new Date(Number(year), Number(month), 1)
      }
    });
    let summary = [];
    for (const b of budget) {
      let totalExpense = 0;

      for (const t of transactions) {
        if (t.category === b.category) {
          totalExpense += t.amount;
        }

      }
      const remainingBudget = b.amount - totalExpense;
      summary.push({
        category: b.category,
        budgetedAmount: b.amount,
        totalExpense: totalExpense,
        remainingBudget: remainingBudget,
        exceeded: totalExpense > b.amount
      })
    }
    res.status(200).json({ summary: summary });


  }
  catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = { addBudget, getBudgets, updateBudget, deleteBudget, getBudgetSummary }; 