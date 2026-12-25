const Transaction = require('../models/Transaction');
const addExpense = async (req, res) => {
  try {
    const { title, amount, description, category, date, type } = req.body;
    const newExpense = await Transaction.create({
      user: req.user.id,
      title,
      amount,
      description,
      category,
      date,
      type
    });
    res.status(201).json({ message: 'Expense added successfully', expense: newExpense });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });

  }
}
const getExpenses = async (req, res) => {
  try {
    const { type, category, startDate, endDate, page, limit } = req.query;

    const { sort } = req.query;

    const pageNumber = Number(page) || 1;
    const limitNumber = Number(limit) || 10;
    const skip = (pageNumber - 1) * limitNumber;
    const filter = {
      user: req.user.id
    }
    if (type) {
      filter.type = type;

    }
    if (category) {
      filter.category = category;
    }
    if (startDate && endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.date = {
        $gte: new Date(startDate),
        $lte: end
      }
    }


    let query = Transaction.find(filter);
    if (sort === 'newest') {
      query = query.sort({ date: -1 });
    }
    else if (sort === 'oldest') {
      query = query.sort({ date: 1 });
    }
    else if (sort === 'highest') {
      query = query.sort({ amount: -1 });
    }
    else if (sort === 'lowest') {
      query = query.sort({ amount: 1 });
    }
    const expenses = await query.skip(skip).limit(limitNumber);
    const totalExpenses = await Transaction.countDocuments(filter);
    const totalPages = Math.ceil(totalExpenses / limitNumber);

    res.status(200).json({ expenses: expenses, currentPage: pageNumber, totalExpenses: totalExpenses, totalPages: totalPages });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}



const updateExpense = async (req, res) => {
  try {
    const id = req.params.id;
    const { title, amount, description, category, date, type } = req.body;
    const updatedExpense = await Transaction.findOneAndUpdate({ _id: id, user: req.user.id }, { title, amount, description, category, date, type }, { new: true, runValidators: true });
    if (!updatedExpense) {
      res.status(404).json({ message: "Expense not found" })
    }
    res.status(200).json({ message: 'Expense updated successfully', expense: updatedExpense });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}
const deleteExpense = async (req, res) => {
  try {
    const id = req.params.id;
    const deletedExpense = await Transaction.findOneAndDelete({ _id: id, user: req.user.id });
    if (!deletedExpense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.status(200).json({ message: 'Expense deleted successfully' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

let getExpenseSummary = async (req, res) => {
  try {
    const Transactions = await Transaction.find({ user: req.user.id });
    let totalIncome = 0;
    for (const t of Transactions) {
      if (t.type === 'income') {
        totalIncome += t.amount;
      }
    }
    let totalExpense = 0;
    for (const t of Transactions) {
      if (t.type === 'expense') {
        totalExpense += t.amount;
      }
    }
    const remainingBalance = totalIncome - totalExpense;
    res.status(200).json({ totalIncome: totalIncome, totalExpense: totalExpense, remainingBalance: remainingBalance });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}
const getMonthlyExpenseSummary = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id, type: 'expense' });
    let monthlySummary = {};
    for (const t of transactions) {
      {
        const month = new Date(t.date).toLocaleDateString('default', { month: 'long' });
        const year = new Date(t.date).getFullYear();
        const monthYear = month + "" + year;
        if (monthlySummary[monthYear]) {
          monthlySummary[monthYear] += t.amount;
        } else {
          monthlySummary[monthYear] = t.amount;
        }
      }
    }
    res.status(200).json({ monthlySummary: monthlySummary });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}
const getExpenseSummaryByCategory = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id, type: 'expense' });
    let categorySummary = {};
    for (const t of transactions) {
      const category = t.category;
      if (categorySummary[category]) {
        categorySummary[category] += t.amount;
      } else {
        categorySummary[category] = t.amount;
      }
    }
    res.status(200).json({ categorySummary: categorySummary });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = { addExpense, getExpenses, updateExpense, deleteExpense, getExpenseSummary, getMonthlyExpenseSummary, getExpenseSummaryByCategory };