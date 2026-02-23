import { appState } from "../app";

export class UserMenu {
  constructor(triggerId, menuId) {
    this.trigger = document.getElementById(triggerId);
    this.menu = document.getElementById(menuId);
    this.isOpen = false;
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.trigger.addEventListener("click", () => this.toggle());

    document.addEventListener("click", (e) => {
      if (!this.menu.contains(e.target) && e.target !== this.trigger) {
        this.close();
      }
    });
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.menu.style.display = "block";
    this.trigger.querySelector("i").classList.remove("fa-chevron-down");
    this.trigger.querySelector("i").classList.add("fa-chevron-up");
    this.isOpen = true;
  }

  close() {
    this.menu.style.display = "none";
    this.trigger.querySelector("i").classList.remove("fa-chevron-up");
    this.trigger.querySelector("i").classList.add("fa-chevron-down");
    this.isOpen = false;
  }

  render() {
    const user = appState.currentUser;
    if (!user) return;

    this.menu.innerHTML = `
      <div class="user-menu-item">My account</div>
      <div class="user-menu-item">My tasks</div>
      <div class="user-menu-item" id="logout-btn">
      <div class="user-menu-item" id="logout-btn">Logout</div>
    `;

    // Обработчик выхода
    const logoutBtn = this.menu.querySelector("#logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        appState.currentUser = null;
        this.close();
        document.querySelector("#content").innerHTML =
          "<p>Авторизуйтесь, чтобы увидеть свои задачи!</p>";
        loginForm.reset();
      });
    }
  }
}
