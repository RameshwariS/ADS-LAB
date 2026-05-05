const baseUrl = "http://localhost:3000";

// INSERT
async function addData() {
  const table = document.getElementById("table").value;
  const id = document.getElementById("id").value;
  const name = document.getElementById("name").value;

  await fetch(`${baseUrl}/post_table/${table}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ id, name })
  });

  alert("Data inserted!");
}

// DELETE
async function deleteData() {
  const table = document.getElementById("delTable").value;
  const id = document.getElementById("delId").value;

  await fetch(`${baseUrl}/del/${table}/${id}`, {
    method: "DELETE"
  });

  alert("Data deleted!");
}

// GET TABLES
async function getTables() {
  const res = await fetch(`${baseUrl}/get_table`);
  const data = await res.json();

  const list = document.getElementById("tables");
  list.innerHTML = "";

  data.forEach(t => {
    const li = document.createElement("li");
    li.textContent = t;
    list.appendChild(li);
  });
}