const API_URL = "http://localhost:5000/api/v1";
const editform = document.getElementById("editForm");
editform.addEventListener("submit", async (e) => {
  e.preventDefault();
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id')
  await updateExpense(id);
  console.log('suucess')

});

const updateExpense = async (id) => {
  const token = localStorage.getItem("token");
  const updatedData = {
    title: document.getElementById("title").value,
    amount: document.getElementById("amount").value,
    type: document.getElementById("type").value,
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
    description: document.getElementById("description").value
  };

  console.log("Sending updated data:", updatedData);



  const response = await fetch(`${API_URL}/expense/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify(updatedData)
  })
  const data = await response.json();


  console.log("update:", data);
  /*
  if (response.ok) {
    window.location.href = 'index.html'



    // await getExpense();
  } else {
    alert(data.message || "update failed")
  }
    */
  console.log("Status:", response.status);
  console.log("Response data:", data);

  if (response.ok) {
    alert("API returned success. Check console.");
    window.location.href = 'index.html'

  } else {
    alert(data.message || "Update failed");
  }

}



const loadExpense = async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");

  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}/expense`, {
    headers: {
      "Authorization": `Bearer ${token}`
    }
  });

  const data = await response.json();

  const expense = data.expenses.find(item => item._id === id);

  if (!expense) {
    alert("Transaction not found");
    return;
  }

  document.getElementById("title").value = expense.title;
  document.getElementById("amount").value = expense.amount;
  document.getElementById("type").value = expense.type;
  document.getElementById("category").value = expense.category;
  document.getElementById("date").value = expense.date.slice(0, 10);
  document.getElementById("description").value = expense.description || "";
};
loadExpense();
