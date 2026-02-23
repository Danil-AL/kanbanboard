export default function Dropdown(tasks, onSelect) {
  if (!tasks || tasks.length === 0) return "";

  return `
    <div class="dropdown-menu">
      ${tasks
        .map(
          (task) => `
          <div class="dropdown-item" data-id="${task.id}">
            ${task.title}
          </div>
        `,
        )
        .join("")}
    </div>
  `;
}
