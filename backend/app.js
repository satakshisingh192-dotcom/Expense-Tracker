const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./db/connect');
const authRouter = require('./routes/authRoute');
const expenseRouter = require('./routes/expenseRoute');
const budgetRouter = require('./routes/BudgetRoute');
app.use(cors({
  origin: 'http://127.0.0.1:5500',
  methods: ['GET', 'POST', 'DELETE', 'PUT', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/expense', expenseRouter);
app.use('/api/v1/budget', budgetRouter);

const port = process.env.PORT || 5000;
async function start() {
  try {
    await connectDB(process.env.MONGO_URI);
    app.listen(port, console.log(`server is running on port ${port}`));
  } catch (err) {
    console.log(err);
  }
}
start();