import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/style.css";
import taskFieldTemplate from "./templates/taskField.html";
import noAccessTemplate from "./templates/noAccess.html";
import { User } from "./models/User";
import { Admin } from "./models/Admin";
import { generateAdmin, generateTestUser } from "./utils";
import { State } from "./state/State";
import { authUser } from "./services/auth";
import { KanbanBoard } from "./components/KanbanBoard";
import { UserMenu } from "./components/UserMenu";

export const appState = new State();

const loginForm = document.querySelector("#app-login-form");

generateTestUser(User);
generateAdmin(Admin);

loginForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  const formData = new FormData(e.target);
  const login = formData.get("login");
  const password = formData.get("password");

  const authorizedUser = authUser(login, password);

  if (!authorizedUser) {
    document.querySelector("#content").innerHTML = noAccessTemplate;
    loginForm.reset();
    return;
  }

  appState.currentUser = authorizedUser;

  if (authorizedUser.role === "admin") {
    await renderAdminInterface();
  } else {
    await renderUserInterface();
  }
});

async function renderAdminInterface() {
  const response = await fetch("/templates/adminPanel.html");
  const adminTemplate = await response.text();
  document.querySelector("#content").innerHTML = adminTemplate;

  // Инициализация канбан-доски
  new KanbanBoard("kanban-container");

  // Инициализация меню пользователя
  const userMenu = new UserMenu("user-trigger", "user-menu");
  userMenu.render();
}

async function renderUserInterface() {
  document.querySelector("#content").innerHTML = taskFieldTemplate;

  new KanbanBoard("kanban-container");

  const userMenu = new UserMenu("user-trigger", "user-menu");
  userMenu.render();
}
