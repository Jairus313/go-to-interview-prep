const canvas = document.querySelector("#canvas");
const rootNode = document.querySelector(".root-node");
const arraysNode = document.querySelector(".arrays-node");
const arraysWidget = document.querySelector("#arraysWidget");
const arraysDetails = document.querySelector("#arraysDetails");
const operationsLayer = document.querySelector("#arraysOperations");
const widgetsLayer = document.querySelector("#revisionWidgets");
const connectorLayer = document.querySelector("#connectorLayer");
const operationConnectors = document.querySelector("#operationConnectors");
const lines = [];
const OPERATION_GAP = 90;
const ROOT_GAP = 90;

const arrayOperations = [
  { id: "introduction", title: "Introduction", summary: "An array stores elements in an ordered, index-based sequence.", complexity: "Access by index: O(1)", code: "values = [4, 8, 15, 16, 23, 42]" },
  { id: "types", title: "Types", summary: "Common forms include static arrays, dynamic arrays, and multidimensional arrays.", complexity: "Space: O(n)", code: "matrix = [[1, 2], [3, 4]]" },
  { id: "traversal", title: "Traversal", summary: "Visit each element once, usually from the first index to the last.", complexity: "Time: O(n) · Space: O(1)", code: "for value in values:\n    visit(value)" },
  { id: "access", title: "Access", summary: "Use an index to read or update an element directly.", complexity: "Time: O(1)", code: "value = values[index]" },
  { id: "insert-beginning", title: "Insert · beginning", summary: "Make space at index 0, then shift existing elements right.", complexity: "Time: O(n) · Space: O(1)*", code: "values.insert(0, value)" },
  { id: "insert-end", title: "Insert · end", summary: "Append a new element after the current final index.", complexity: "Amortized time: O(1)", code: "values.append(value)" },
  { id: "insert-index", title: "Insert · index", summary: "Shift elements from the target index right before placing the value.", complexity: "Time: O(n) · Space: O(1)*", code: "values.insert(index, value)" },
  { id: "delete-beginning", title: "Delete · beginning", summary: "Remove index 0 and shift every remaining element left.", complexity: "Time: O(n)", code: "values.pop(0)" },
  { id: "delete-end", title: "Delete · end", summary: "Remove the final element without shifting the remaining values.", complexity: "Time: O(1)", code: "values.pop()" },
  { id: "delete-index", title: "Delete · index", summary: "Remove the target element and close the gap by shifting left.", complexity: "Time: O(n)", code: "values.pop(index)" },
  { id: "searching", title: "Searching", summary: "Scan values linearly, or use binary search when the array is sorted.", complexity: "Linear: O(n) · Binary: O(log n)", code: "for index, value in enumerate(values):\n    if value == target:\n        return index" },
  { id: "updating", title: "Updating", summary: "Replace the value at a known index while preserving the array shape.", complexity: "Time: O(1)", code: "values[index] = new_value" },
  { id: "complexity", title: "Complexity", summary: "Arrays trade flexible insertion for fast indexed access and compact storage.", complexity: "Access O(1) · Search O(n) · Insert O(n)", code: "# Choose arrays when indexed access matters" },
];

function clearLines() {
  lines.splice(0).forEach((line) => line.remove());
}

function createLine(start, end, options = {}) {
  if (!window.LeaderLine) return null;
  const line = new window.LeaderLine(start, end, {
    color: "#18232d",
    size: 1,
    path: "fluid",
    startPlug: "behind",
    endPlug: "arrow1",
    zIndex: 0,
    ...options,
  });
  lines.push(line);
  return line;
}

function positionOperationCluster() {
  if (!operationsLayer || !arraysWidget || !canvas || !operationsLayer.classList.contains("is-visible")) return;
  const canvasRect = canvas.getBoundingClientRect();
  const arraysRect = arraysWidget.getBoundingClientRect();
  const operationWidth = operationsLayer.getBoundingClientRect().width;
  const left = Math.max(24, arraysRect.left - canvasRect.left - operationWidth - OPERATION_GAP);
  operationsLayer.style.left = `${left}px`;
}

function positionRootWidget() {
  if (!rootNode || !canvas) return;
  const canvasRect = canvas.getBoundingClientRect();
  rootNode.style.left = `${canvasRect.width / 2}px`;
  rootNode.style.right = "auto";
}

function positionArraysWidget() {
  if (!rootNode || !arraysWidget || !canvas) return;
  const canvasRect = canvas.getBoundingClientRect();
  const rootRect = rootNode.getBoundingClientRect();
  const arraysRight = rootRect.left - ROOT_GAP;
  arraysWidget.style.left = "auto";
  arraysWidget.style.right = `${canvasRect.right - arraysRight}px`;
  arraysWidget.style.transform = "translateY(-50%)";
}

function updateLines() {
  clearLines();
  if (operationConnectors) operationConnectors.replaceChildren();
  if (!window.LeaderLine || !rootNode || !arraysNode) return;

  const arraysAnchor = arraysWidget?.classList.contains("is-expanded")
    ? arraysWidget
    : arraysNode;
  positionRootWidget();
  positionArraysWidget();

  createLine(rootNode, arraysAnchor, {
    startSocket: "left",
    endSocket: "right",
  });

  if (!operationsLayer.classList.contains("is-visible")) return;
  positionOperationCluster();
  if (!connectorLayer || !operationConnectors) return;
  const canvasRect = canvas.getBoundingClientRect();
  const arraysAnchorRect = arraysAnchor.getBoundingClientRect();
  const hubX = arraysAnchorRect.left - canvasRect.left;
  const hubY = arraysAnchorRect.top - canvasRect.top + arraysAnchorRect.height / 2;
  operationsLayer.querySelectorAll(".operation-node").forEach((operationNode) => {
    const operationRect = operationNode.getBoundingClientRect();
    const endX = operationRect.right - canvasRect.left;
    const endY = operationRect.top - canvasRect.top + operationRect.height / 2;
    const curve = Math.max(70, Math.min(180, (hubX - endX) * 0.42));
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute(
      "d",
      `M ${hubX} ${hubY} C ${hubX - curve} ${hubY}, ${endX + curve} ${endY}, ${endX} ${endY}`,
    );
    path.setAttribute("marker-end", "url(#operationArrow)");
    operationConnectors.append(path);
  });
}

function scheduleLineUpdate() {
  requestAnimationFrame(() => {
    updateLines();
    requestAnimationFrame(() => lines.forEach((line) => line.position()));
  });
}

function renderArrayOperations() {
  if (!operationsLayer) return;
  const branchedOperations = arrayOperations.filter((operation) => !["introduction", "types", "complexity"].includes(operation.id));
  operationsLayer.innerHTML = branchedOperations.map((operation) => (
    `<button class="operation-node" type="button" data-operation-id="${operation.id}">${operation.title}</button>`
  )).join("");
}

function bringToFront(widget) {
  const highest = [...widgetsLayer.querySelectorAll(".revision-widget")]
    .reduce((max, current) => Math.max(max, Number(current.style.zIndex) || 0), 4);
  widget.style.zIndex = String(highest + 1);
}

function makeDraggable(widget, handle) {
  handle.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    bringToFront(widget);
    const canvasRect = canvas.getBoundingClientRect();
    const widgetRect = widget.getBoundingClientRect();
    const offsetX = event.clientX - widgetRect.left;
    const offsetY = event.clientY - widgetRect.top;

    const move = (moveEvent) => {
      const left = Math.max(8, Math.min(canvasRect.width - widgetRect.width - 8, moveEvent.clientX - canvasRect.left - offsetX));
      const top = Math.max(8, Math.min(canvasRect.height - widgetRect.height - 8, moveEvent.clientY - canvasRect.top - offsetY));
      widget.style.left = `${left}px`;
      widget.style.top = `${top}px`;
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  });
}

function openRevisionWidget(operation, sourceButton) {
  const existing = widgetsLayer.querySelector(`[data-widget-id="${operation.id}"]`);
  if (existing) {
    bringToFront(existing);
    return;
  }

  const widget = document.createElement("article");
  widget.className = "revision-widget";
  widget.dataset.widgetId = operation.id;
  widget.innerHTML = `
    <header class="widget-header">
      <h2 class="widget-title">${operation.title}</h2>
      <div class="widget-actions">
        <button class="widget-action minimize-widget" type="button" aria-label="Minimize ${operation.title}">−</button>
        <button class="widget-action close-widget" type="button" aria-label="Close ${operation.title}">×</button>
      </div>
    </header>
    <div class="widget-body">
      <p>${operation.summary}</p>
      <p class="widget-label">Complexity</p>
      <p>${operation.complexity}</p>
      <p class="widget-label">Python</p>
      <pre class="widget-code">${operation.code}</pre>
    </div>`;
  widgetsLayer.append(widget);

  const canvasRect = canvas.getBoundingClientRect();
  const sourceRect = sourceButton.getBoundingClientRect();
  const offset = widgetsLayer.querySelectorAll(".revision-widget").length * 18;
  const left = Math.min(canvasRect.width - widget.offsetWidth - 12, Math.max(12, arraysNode.getBoundingClientRect().right - canvasRect.left + 20 + offset));
  const top = Math.min(canvasRect.height - widget.offsetHeight - 12, Math.max(72, sourceRect.top - canvasRect.top - 20 + offset));
  widget.style.left = `${left}px`;
  widget.style.top = `${top}px`;
  bringToFront(widget);

  const header = widget.querySelector(".widget-header");
  makeDraggable(widget, header);
  header.addEventListener("pointerdown", () => bringToFront(widget));
  widget.querySelector(".close-widget").addEventListener("click", () => widget.remove());
  widget.querySelector(".minimize-widget").addEventListener("click", () => {
    widget.classList.toggle("is-minimized");
  });
}

function pinArraysRightEdge() {
  if (!arraysWidget || !arraysNode || !canvas) return;
  const canvasRect = canvas.getBoundingClientRect();
  const nodeRect = arraysNode.getBoundingClientRect();
  arraysWidget.style.left = "auto";
  arraysWidget.style.right = `${canvasRect.right - nodeRect.right}px`;
  arraysWidget.style.transform = "translateY(-50%)";
}

function releaseArraysRightEdge() {
  if (!arraysWidget) return;
  arraysWidget.style.removeProperty("left");
  arraysWidget.style.removeProperty("right");
  arraysWidget.style.removeProperty("transform");
}

renderArrayOperations();
arraysWidget?.addEventListener("click", () => {
  const isOpen = operationsLayer.classList.toggle("is-visible");
  if (isOpen) pinArraysRightEdge();
  arraysNode.setAttribute("aria-expanded", String(isOpen));
  arraysWidget?.classList.toggle("is-expanded", isOpen);
  if (arraysDetails) arraysDetails.hidden = !isOpen;
  if (!isOpen) releaseArraysRightEdge();
  scheduleLineUpdate();
});
operationsLayer?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-operation-id]");
  if (!button) return;
  const operation = arrayOperations.find((item) => item.id === button.dataset.operationId);
  if (operation) openRevisionWidget(operation, button);
});

const resizeObserver = new ResizeObserver(() => {
  scheduleLineUpdate();
});
resizeObserver.observe(canvas);
resizeObserver.observe(arraysWidget);
resizeObserver.observe(operationsLayer);
resizeObserver.observe(rootNode);
window.addEventListener("resize", () => lines.forEach((line) => line.position()));
window.addEventListener("load", updateLines);
updateLines();
