function signup() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;

  // Get plan from URL or default to free
  const urlParams = new URLSearchParams(window.location.search);
  const plan = urlParams.get('plan') || 'free';

  if (!name || !email || !password || !role) {
    alert("Please fill all fields");
    return;
  }

  let users = JSON.parse(localStorage.getItem("users")) || [];

  if (users.find(u => u.email === email)) {
    alert("Account already exists");
    return;
  }

  users.push({ name, email, password, role, plan });
  localStorage.setItem("users", JSON.stringify(users));

  alert("Account created successfully!");
  window.location.href = "login.html";
}
