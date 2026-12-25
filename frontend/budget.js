const API_URL = 'http://localhost:5000/api/v1';
let editingBudgetId = null;
const budgetForm = document.getElementById("budgetForm");
budgetForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (editingBudgetId) {
    await updateBudget(editingBudgetId);
    editingBudgetId = null;
  } else {
    await addBudget();
  }

})
const getBudget = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/budget`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  }

  )
  const data = await response.json();
  const budgetList = document.getElementById("budgetList");
  budgetList.innerHTML = "";
  if (data.budgets.length === 0) {
    budgetList.textContent = "no budget"
  } else {
    data.budgets.forEach((budget) => {
      const b = document.createElement("div");
      b.innerHTML += `
            <h3>${budget.category}</h3>
            <p>Budget Amount: ₹${budget.amount}</p>
            <p>Month: ${budget.month}</p>
            <p>Year: ${budget.year}</p>
            <button  class="deletebtn" data-id="${budget._id}">Delete</button>
            <button class="editbtn" data-id="${budget._id}">Edit</button>
      `
      budgetList.appendChild(b);
    })
    deletebtn = document.querySelectorAll(".deletebtn");
    deletebtn.forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.dataset.id;
        DeleteBudget(id);
      })
    })
    editbtn = document.querySelectorAll(".editbtn");
    editbtn.forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.dataset.id;
        const budget = data.budgets.find((t) => t._id === id);

        document.getElementById("category").value = budget.category;
        document.getElementById("amount").value = budget.amount;
        document.getElementById("month").value = budget.month;
        document.getElementById("year").value = budget.year;
        editingBudgetId = id;

      })
    })


  }
}

const addBudget = async () => {
  const token = localStorage.getItem("token");

  const category = document.getElementById("category").value;
  const amount = document.getElementById("amount").value;
  const month = document.getElementById("month").value;
  const year = document.getElementById("year").value;
  const response = await fetch(`${API_URL}/budget`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`

    },
    body: JSON.stringify({
      category,
      amount,
      month,
      year
    })
  })
  const data = await response.json();
  console.log("Budget-add", data);
  if (response.ok) {
    document.getElementById("budgetForm").reset();
    await getBudget();
    await getBudgetSummary();
  }
}

const DeleteBudget = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/budget/${id}`, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  }

  )
  const data = await response.json();
  console.log("Delete:", data);
  await getBudget();
}
const updateBudget = async (id) => {
  const token = localStorage.getItem("token");
  const category = document.getElementById("category").value;
  const amount = document.getElementById("amount").value;
  const month = document.getElementById("month").value;
  const year = document.getElementById("year").value;
  const response = await fetch(`${API_URL}/budget/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      category,
      amount,
      month,
      year
    })
  })
  const data = await response.json();
  console.log("updateBudget", data);
  if (response.ok) {
    document.getElementById("budgetForm").reset();
    await getBudget();
  }
}

const getBudgetSummary = async () => {
  const token = localStorage.getItem("token");
  const month = new Date().getMonth() + 1;
  const year = new Date().getFullYear();
  const response = await fetch(`${API_URL}/budget/summary?month=${month}&year=${year}`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  })
  const data = await response.json();

  console.log("Budget Summary:", data);
  const summaryDiv = document.getElementById("budgetSummary");
  summaryDiv.innerHTML = "";
  data.summary.forEach((item) => {
    const progress = (item.totalExpense / item.budgetedAmount) * 100;
    summaryDiv.innerHTML += `
    <div class="budget-card">
      <h3>${item.category}</h3>
        <p>Budgeted Amount: ${item.budgetedAmount}</p>
        <p>Total Expense: ${item.totalExpense}</p>
        <p>Remaining Budget: ${item.remainingBudget}</p>
        <p>Budget Used: ${progress.toFixed(2)}%</p>
        <p>Status: ${item.exceeded ? "Budget Exceeded" : "Within Budget"}</p>
        </div>
    `
  })


}
getBudget();
getBudgetSummary();