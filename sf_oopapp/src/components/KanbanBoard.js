function getStorageKey(listName, user) {
  return `tasks_${user.username}_${listName}`;
}

function getFromStorage(listName, user) {
  return JSON.parse(
    localStorage.getItem(getStorageKey(listName, user)) || "[]",
  );
}

function saveToStorage(tasks, listName, user) {
  localStorage.setItem(getStorageKey(listName, user), JSON.stringify(tasks));
}

export class KanbanBoard {
  constructor(containerId, user) {
    this.user = user;
    this.isAdmin = user.role === "admin";

    this.container = document.getElementById(containerId);
    if (!this.container) {
      console.error("Контейнер не найден");
      return;
    }

    this.lists = ["backlog", "ready", "in-progress", "finished"];
    this.draggedTask = null;
    this.sourceList = null;

    this.render();
    this.setupEventListeners();
    this.updateFooterStats();
  }

  render() {
    this.container.innerHTML = `
      <div class="kanban-board d-flex gap-3 overflow-auto pb-3">
        ${this.lists.map((list) => this.renderList(list)).join("")}
      </div>
      <footer class="kanban-footer mt-4 p-3 bg-white rounded shadow-sm d-flex justify-content-between">
        <div>Активные задачи: <strong id="active-count">0</strong></div>
        <div>Завершённые: <strong id="finished-count">0</strong></div>
      </footer>
    `;

    this.initDragAndDrop();
  }

  renderList(listName) {
    const tasks = getFromStorage(listName, this.user) || [];
    const isEmpty = tasks.length === 0;

    let addForm = "";
    if (this.isAdmin || listName === "backlog") {
      addForm = `
        <div class="mt-3">
          <button class="btn btn-sm btn-success btn-add" data-list="${listName}">
            + Добавить задачу
          </button>
        </div>
      `;
    }

    let clearBtn = "";
    if (this.isAdmin) {
      clearBtn = `<button class="btn btn-clear position-absolute top-0 end-0 m-2 text-danger fw-bold" data-list="${listName}" title="Очистить список">×</button>`;
    }

    return `
      <div class="kanban-list card flex-shrink-0" data-list="${listName}" 
           style="min-width: 320px; max-width: 360px;">
        <div class="card-header bg-light position-relative">
          <h5 class="mb-0">${this.formatListName(listName)}</h5>
          ${clearBtn}
        </div>
        <div class="card-body dropzone p-2 min-vh-50" 
             data-list="${listName}">
          ${tasks.map((task) => this.renderTask(task)).join("")}
          ${addForm}
        </div>
      </div>
    `;
  }

  renderTask(task) {
    const canDelete = this.isAdmin;
    const deleteBtn = canDelete
      ? `
      <button class="btn btn-sm btn-danger delete-task-btn position-absolute top-0 end-0 m-1" data-id="${task.id}">
        ×
      </button>
    `
      : "";

    return `
      <div class="task-card position-relative shadow-sm mb-2 p-3 bg-white rounded border draggable"
           draggable="true"
           data-id="${task.id}"
           data-list="${task.list || "backlog"}">
        <div class="fw-medium">${task.title}</div>
        <small class="text-muted">ID: ${task.id}</small>
        ${deleteBtn}
      </div>
    `;
  }

  formatListName(name) {
    return name
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }

  initDragAndDrop() {
    const draggables = this.container.querySelectorAll(".draggable");
    const dropzones = this.container.querySelectorAll(".dropzone");

    draggables.forEach((item) => {
      item.addEventListener("dragstart", (e) => {
        this.draggedTask = item;
        this.sourceList = item.closest(".kanban-list").dataset.list;
        setTimeout(() => (item.style.opacity = "0.4"), 0);
      });

      item.addEventListener("dragend", () => {
        setTimeout(() => (item.style.opacity = "1"), 0);
        this.draggedTask = null;
        this.sourceList = null;

        dropzones.forEach((zone) => zone.classList.remove("drag-over"));
      });
    });

    dropzones.forEach((zone) => {
      zone.addEventListener("dragover", (e) => {
        e.preventDefault();
        zone.classList.add("drag-over");
      });

      zone.addEventListener("dragleave", () => {
        zone.classList.remove("drag-over");
      });

      zone.addEventListener("drop", (e) => {
        e.preventDefault();
        zone.classList.remove("drag-over");

        if (!this.draggedTask) return;

        const targetList = zone.dataset.list;

        if (targetList === this.sourceList) return;

        // Удаляем из старого списка
        let sourceTasks = getFromStorage(this.sourceList, this.user) || [];
        const taskId = Number(this.draggedTask.dataset.id);
        const task = sourceTasks.find((t) => t.id === taskId);

        if (!task) return;

        sourceTasks = sourceTasks.filter((t) => t.id !== taskId);
        saveToStorage(sourceTasks, this.sourceList, this.user);

        let targetTasks = getFromStorage(targetList, this.user) || [];
        task.list = targetList;
        targetTasks.push(task);
        saveToStorage(targetTasks, targetList, this.user);

        this.rerenderList(this.sourceList);
        this.rerenderList(targetList);
        this.updateFooterStats();
      });
    });
  }

  setupEventListeners() {
    this.container.addEventListener("click", (e) => {
      const t = e.target;

      // Добавить задачу
      if (t.classList.contains("btn-add")) {
        const list = t.dataset.list;
        if (!this.isAdmin && list !== "backlog") return;
        this.addTaskPrompt(list);
      }

      // Удалить задачу (только админ)
      if (t.classList.contains("delete-task-btn") && this.isAdmin) {
        const id = Number(t.dataset.id);
        const listEl = t.closest(".kanban-list");
        const listName = listEl.dataset.list;
        this.deleteTask(id, listName);
      }

      // Очистить список (только админ)
      if (t.classList.contains("btn-clear") && this.isAdmin) {
        const listName = t.dataset.list;
        if (confirm(`Очистить список "${this.formatListName(listName)}"?`)) {
          localStorage.removeItem(getStorageKey(listName, this.user));
          this.rerenderList(listName);
          this.updateFooterStats();
        }
      }
    });
  }

  addTaskPrompt(listName) {
    const title = prompt("Введите название задачи:");
    if (!title?.trim()) return;

    let tasks = getFromStorage(listName, this.user) || [];
    if (tasks.length >= 50) {
      alert("Лимит 50 задач в списке");
      return;
    }

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      list: listName,
    };
    tasks.push(newTask);
    saveToStorage(tasks, listName, this.user);

    this.rerenderList(listName);
    this.updateFooterStats();
  }

  deleteTask(taskId, listName) {
    let tasks = getFromStorage(listName, this.user) || [];
    tasks = tasks.filter((t) => t.id !== taskId);
    saveToStorage(tasks, listName, this.user);

    this.rerenderList(listName);
    this.updateFooterStats();
  }

  rerenderList(listName) {
    const listEl = this.container.querySelector(
      `[data-list="${listName}"] .dropzone`,
    );
    if (!listEl) return;

    const tasks = getFromStorage(listName, this.user) || [];
    let html = tasks.map((t) => this.renderTask(t)).join("");

    const addBtn =
      this.isAdmin || listName === "backlog"
        ? `<div class="mt-3"><button class="btn btn-sm btn-success btn-add" data-list="${listName}">+ Добавить задачу</button></div>`
        : "";

    listEl.innerHTML = html + addBtn;

    this.initDragAndDrop();
  }

  updateFooterStats() {
    const active = (getFromStorage("backlog", this.user) || []).length;
    const finished = (getFromStorage("finished", this.user) || []).length;

    document.getElementById("active-count").textContent = active;
    document.getElementById("finished-count").textContent = finished;
  }
}
