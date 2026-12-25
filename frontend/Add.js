
const API_URL = 'http://localhost:5000/api/v1';
const addExpense = async () => {
  const token = localStorage.getItem("token");
  const title = document.getElementById("title").value;
  const amount = document.getElementById("amount").value;
  const type = document.getElementById("type").value;
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;
  const description = document.getElementById("description").value;


  const response = await fetch(`${API_URL}/expense`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({
      title,
      amount,
      type,
      category,
      date,
      description
    })

  })
  const data = response.json();
  console.log(data);
  if (response.ok) {
    document.getElementById("addExp").reset();
    window.location.href = " index.html"

  }
}
const addForm = document.getElementById("addExp");
addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addExpense();
});