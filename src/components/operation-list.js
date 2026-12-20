import { arrayDetailIds } from "../data/arrays-content.js";
import { highlightPython } from "../utils/highlight-python.js";

export function createOperationList(container, operations) {
  const visibleOperations = operations.filter(({ id }) => !arrayDetailIds.has(id));
  container.innerHTML = visibleOperations.map((operation) => (
    `<button class="operation-node" type="button" data-operation-id="${operation.id}" aria-expanded="false">
      <strong class="operation-title">${operation.title}</strong>
      <span class="operation-details" hidden>
        <span>${operation.summary}</span>
        <span class="operation-label">Complexity</span>
        <span>${operation.complexity}</span>
        <span class="operation-label">Python</span>
        <code>${highlightPython(operation.code)}</code>
      </span>
    </button>`
  )).join("");
}
