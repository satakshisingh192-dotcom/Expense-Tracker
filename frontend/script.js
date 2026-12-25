
const API_URL = 'http://localhost:5000/api/v1';
let currentPage = 1;
//const Budget = require("../backend/models/Budget");
const registerForm = document.getElementById("registerForm");
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("RegisterName").value;
  const email = document.getElementById("RegisterEmail").value;
  const password = document.getElementById("RegisterPass").value;
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      name,
      email,
      password
    })
  })
  const data = await response.json();
  console.log("register Success", data);
  document.getElementById("registerForm").reset();
})
const loginForm = document.getElementById("LoginForm");
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("LoginEmail").value;
  const password = document.getElementById("LoginPass").value;
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      email,
      password
    })
  })
  const data = await response.json();

  if (response.ok) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("userName", data.user.name);
    localStorage.setItem("userEmail", data.user.email);
    document.getElementById("registerForm").hidden = true;
    document.getElementById("LoginForm").hidden = true;
    document.getElementById("Reg").hidden = true;
    document.getElementById("Log").hidden = true;
    document.getElementById("dashboard").hidden = false;
    document.querySelector(".profile").hidden = false;
    document.querySelector('.sidebar').hidden = false;
    document.querySelector('.auth-container').hidden = true;
    await getExpenseSummary();
    await getExpense();
    await getMonthlySummary();
    await getCategorySummary();
    await showUserProfile();
    //await getBudget();

    console.log("Login Successful:", data);
    document.getElementById("LoginForm").reset();
    console.log(data.user.name)
    console.log(data.user.email)
  } else {
    console.log("Login Failed:", data);
  }


})

//registerUser();


const getExpense = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/expense`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  })
  const data = await response.json();
  const expenseList = document.getElementById("expenseList");
  expenseList.innerHTML = "";
  if (data.expenses.length === 0) {
    expenseList.textContent = "No Transactions Found"
  }
  else {
    data.expenses.forEach((expense) => {
      const item = document.createElement("div");
      item.innerHTML = `
        <h3>${expense.title}</h3>
         <p>Amount: ${expense.amount}</p>
            <p>Type: ${expense.type}</p>
            <p>Category: ${expense.category}</p>
            <button class="deletebtn" data-id =${expense._id}>Delete</button>
            <button class="editbtn" data-id=${expense._id}>Update</button>

      `
      expenseList.appendChild(item);
    });
    const deletebtn = document.querySelectorAll('.deletebtn');
    deletebtn.forEach((button) => {
      button.addEventListener("click", async () => {
        const id = button.dataset.id;
        await deleteExpense(id);
        await getExpenseSummary();
      })
    })
    const editbtn = document.querySelectorAll('.editbtn');
    editbtn.forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.id;
        window.location.href = `Edit.html?id=${id}`
      })
    })
  }
  console.log(data);
}


const updateExpense = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/expense/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      title: document.getElementById("title").value,
      amount: document.getElementById("amount").value,
      type: document.getElementById("type").value,
      category: document.getElementById("category").value,
      date: document.getElementById("date").value,
      description: document.getElementById("description").value
    })
  })
  const data = await response.json();


  console.log("update:", data);
  if (response.ok) {

    await getExpense();
  }


}
const deleteExpense = async (id) => {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/expense/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    }
  })
  const data = await response.json();
  console.log("deleted")
  if (response.ok) {

    await getExpense();
  }
}
const getExpenseSummary = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/expense/summary`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`
    }

  })
  const data = await response.json();
  document.getElementById("totalInc").textContent = data.totalIncome;
  document.getElementById("totalExp").textContent = data.totalExpense;
  document.getElementById("balance").textContent = data.remainingBalance;


  console.log("Expense Summary:", data);

}
const getMonthlySummary = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/expense/monthly-summary`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  })
  const data = await response.json();

  console.log("Monthly Summary:", data);
  const monthlysumm = document.getElementById("monthlySummary");
  monthlysumm.innerHTML = "";
  for (const month in data.monthlySummary) {
    monthlysumm.innerHTML += `
       <p>${month}: ${data.monthlySummary[month]}</p>
    `
  }
}
const getCategorySummary = async () => {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/expense/category-summary`, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  })
  const data = await response.json();
  console.log("Catgeory-summary", data);
  const categorysumm = document.getElementById("categorySummary");
  categorysumm.innerHTML = "";
  for (const category in data.categorySummary) {
    categorysumm.innerHTML += `
            <p>${category}: ${data.categorySummary[category]}</p>
    `
  }

}





/*const filterByType = async (type) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/expense?type=${type}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    }
  );

  const data = await response.json();

  console.log("Filtered Expenses:", data);
};

 filterByCategory = async (category) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/expense?category=${category}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    }
  );

  const data = await response.json();

  console.log("Filtered by Category:", data);
};

const filterByDate = async (startDate, endDate) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/expense?startDate=${startDate}&endDate=${endDate}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    }
  );

  const data = await response.json();

  console.log("Filtered by Date:", data);
};*/
const sortExpenses = async (sort) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/expense?sort=${sort}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    }
  );

  const data = await response.json();

  console.log("Sorted Expenses:", data);
};
const getExpensesByPage = async (page, limit) => {
  const token = localStorage.getItem("token");

  const response = await fetch(
    `${API_URL}/expense?page=${page}&limit=${limit}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    }
  );

  const data = await response.json();

  console.log("Paginated Expenses:", data);
};

const getFilteredExpenses = async () => {
  const token = localStorage.getItem("token");
  const type = document.getElementById("filterType").value;
  const category = document.getElementById("filterCategory").value;
  const startDate = document.getElementById("startDate").value;
  const endDate = document.getElementById("endDate").value;
  const sort = document.getElementById("sortExpenses").value;
  const page = currentPage;
  const limit = 100;
  const response = await fetch(
    `${API_URL}/expense?type=${type}&category=${category}&startDate=${startDate}&endDate=${endDate}&sort=${sort}&page=${page}&limit=${limit}`,
    {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    }
  );

  const data = await response.json();


  console.log("Combined Filter Results:", data);
  const expenseList = document.getElementById("expenseList");
  expenseList.innerHTML = "";
  if (data.expenses.length === 0) {
    expenseList.textContent = "No Transactions Found"
  }
  else {
    data.expenses.forEach((expense) => {

      expenseList.innerHTML += `
      <div>
        <h3>${expense.title}</h3>
         <p>Amount: ${expense.amount}</p>
            <p>Type: ${expense.type}</p>
            <p>Category: ${expense.category}</p>
            <p>Date: ${expense.date}</p>

        <button class="deletebtn" data-id="${expense._id}">
            Delete
        </button>

        <button class="editbtn" data-id="${expense._id}">
            Update
        </button>
            </div>

      `


    });

  }
  // Delete button
  const deletebtn = expenseList.querySelectorAll(".deletebtn");

  deletebtn.forEach((button) => {
    button.addEventListener("click", async () => {
      const id = button.dataset.id;

      await deleteExpense(id);
      await getExpenseSummary();
      await getFilteredExpenses();
    });
  });

  // Update button
  const editbtn = expenseList.querySelectorAll(".editbtn");

  editbtn.forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;
      window.location.href = `Edit.html?id=${id}`;
    });
  });
}
document.getElementById("filterType")
  .addEventListener("change", getFilteredExpenses);
document.getElementById("filterCategory")
  .addEventListener("change", getFilteredExpenses);
document.getElementById("startDate").addEventListener("change", getFilteredExpenses);

document.getElementById("endDate").addEventListener("change", getFilteredExpenses);

document.getElementById("clearFilters").addEventListener("click", () => {
  document.getElementById("filterType").value = "";
  document.getElementById("filterCategory").value = "";
  document.getElementById("startDate").value = "";
  document.getElementById("endDate").value = "";

  getFilteredExpenses();
});
document.getElementById("nextPage").addEventListener("click", () => {
  currentPage++;
  getFilteredExpenses();
});
document.getElementById("prevPage").addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    getFilteredExpenses();
  }
});
document.getElementById("sortExpenses").addEventListener("change", () => {
  currentPage = 1;
  getFilteredExpenses();
});
window.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");

  if (token) {
    document.getElementById("registerForm").hidden = true;
    document.getElementById("LoginForm").hidden = true;
    document.getElementById("Reg").hidden = true;
    document.getElementById("Log").hidden = true;
    document.getElementById("dashboard").hidden = false;
    document.querySelector(".profile").hidden = false;
    document.querySelector(".sidebar").hidden = false;
    document.querySelector('.auth-container').hidden = true;
    await getExpenseSummary();
    await getExpense();
    await getFilteredExpenses();
    await getMonthlySummary();
    await getCategorySummary();
    await showUserProfile();
  }
});
document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("token");

  document.getElementById("dashboard").hidden = true;
  document.getElementById("LoginForm").hidden = false;
  document.getElementById("registerForm").hidden = false;
  document.getElementById("Reg").hidden = false;
  document.getElementById("Log").hidden = false;
  document.querySelector(".profile").hidden = true;
  document.querySelector(".sidebar").hidden = true;
  document.querySelector('.auth-container').hidden = false;
  document.getElementById("registerForm").reset();
  document.getElementById("LoginForm").reset();

});
// Login password eye icon
document.getElementById("toggleLoginPass").addEventListener("click", () => {
  const password = document.getElementById("LoginPass");

  if (password.type === "password") {
    password.type = "text";
  } else {
    password.type = "password";
  }
});

// Register password eye icon
document.getElementById("toggleRegisterPass").addEventListener("click", () => {
  const password = document.getElementById("RegisterPass");

  if (password.type === "password") {
    password.type = "text";
  } else {
    password.type = "password";
  }
});
const showUserProfile = () => {
  const name = localStorage.getItem("userName");
  const email = localStorage.getItem("userEmail");

  document.getElementById("welcomeName").textContent = `Hello, ${name}!`;
  document.getElementById("welcomeEmail").textContent = email;

  document.getElementById("userAvatar").textContent =
    name.charAt(0).toUpperCase();
};


