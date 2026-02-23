import { KanbanBoard } from "./components/KanbanBoard.js";

let currentUser = null;

// ────────────────────────────────────────────────
// Auth helpers
// ────────────────────────────────────────────────

function getUsers() {
  return JSON.parse(localStorage.getItem("kanban_users") || "{}");
}

function saveUsers(users) {
  localStorage.setItem("kanban_users", JSON.stringify(users));
}

function login(username, password) {
  const users = getUsers();
  if (users[username]) {
    // проверка пароля
    if (users[username].password !== password) {
      alert("Неверный пароль");
      return null;
    }
    return users[username];
  } else {
    // регистрация нового пользователя
    const role = username.toLowerCase() === "admin" ? "admin" : "user";
    users[username] = { password, role };
    saveUsers(users);
    alert(`Пользователь ${username} создан (роль: ${role})`);
    return { username, role };
  }
}

// ────────────────────────────────────────────────
// Инициализация
// ────────────────────────────────────────────────

document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  if (!username || !password) {
    alert("Заполните логин и пароль");
    return;
  }

  currentUser = login(username, password);
  if (!currentUser) return;

  document.getElementById("current-user").textContent =
    `${currentUser.username} (${currentUser.role})`;
  document.getElementById("login-screen").style.display = "none";
  document.getElementById("app").style.display = "block";

  // Запускаем канбан для текущего пользователя
  new KanbanBoard("kanban-container", currentUser);
});

document.getElementById("logout-btn").addEventListener("click", () => {
  currentUser = null;
  document.getElementById("app").style.display = "none";
  document.getElementById("login-screen").style.display = "block";
  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
});
