export default function AddTaskForm(listName, isEmpty, showButton = true) {
  if (!showButton) return "";

  return `
    <button class="btn btn-add ${isEmpty ? "btn-disabled" : ""}"
            data-list="${listName}"
            ${isEmpty ? "disabled" : ""}>
      + Add card
    </button>
  `;
}
