import { highlightPython } from "../utils/highlight-python.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
}

function renderOperationDetail(field, value) {
  if (field === "code") {
    return `<span class="operation-label">Python</span><code>${highlightPython(value)}</code>`;
  }

  if (field === "complexity") {
    return `<span class="operation-label">Complexity</span><span>${escapeHtml(value)}</span>`;
  }

  return "";
}

export function createOperationList(container, operations) {
  container.innerHTML = operations.map((operation) => (
    `<button class="operation-node" type="button" data-operation-id="${operation.id}" aria-expanded="false">
      <strong class="operation-title">${operation.title}</strong>
      <span class="operation-details" hidden>
        <span>${escapeHtml(operation.summary)}</span>
        ${Object.entries(operation)
          .filter(([field]) => field === "complexity" || field === "code")
          .map(([field, value]) => renderOperationDetail(field, value))
          .join("")}
      </span>
    </button>`
  )).join("");
}
