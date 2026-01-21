// SIGN UP
function signup() {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!name || !email || !password) {
    alert("All fields are required");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  // Check if user already exists
  const exists = users.find(user => user.email === email);
  if (exists) {
    alert("Account already exists");
    return;
  }

  users.push({ name, email, password });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Account created successfully!");
  window.location.href = "login.html";
}

// LOGIN
function login() {
  const email = document.querySelector('input[type="email"]').value;
  const password = document.querySelector('input[type="password"]').value;

  // ADMIN LOGIN
  if (email === "admin@volt.com" && password === "admin123") {
    localStorage.setItem("role", "admin");
    window.location.href = "admin-dashboard.html";
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  const validUser = users.find(
    user => user.email === email && user.password === password
  );

  if (validUser) {
    localStorage.setItem("role", "user");
    localStorage.setItem("userName", validUser.name);
    window.location.href = "user-dashboard.html";
  } else {
    alert("Invalid login credentials");
  }
}
