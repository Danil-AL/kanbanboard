export default function TaskCard(task) {
  return `
    <div class="task-item" data-id="${task.id}">
      <span>${task.title}</span>
      <button class="delete-task-btn" data-id="${task.id}" title="Удалить задачу">×</button>
    </div>
  `;
}
