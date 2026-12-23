import { appConfig, applyCssConfig } from "./config/app-config.js";
import { loadCurriculum } from "./data/curriculum-loader.js";
import { ConnectorManager } from "./connectors/connector-manager.js";
import { createOperationList } from "./components/operation-list.js?v=5";
import { renderMindMap } from "./components/mind-map.js?v=5";
import { getAppElements } from "./utils/dom.js?v=5";

applyCssConfig();

async function bootstrap() {
const curriculum = await loadCurriculum();
const nodesLayer = document.querySelector("#mindMapNodes");
const rootTitle = document.querySelector(".root-title");
const primaryTopic = curriculum.topics[0];

renderMindMap(nodesLayer, curriculum);
rootTitle.textContent = curriculum.root.title;

const elements = getAppElements();
const {
  arraysWidget,
  arraysNode,
  arraysDetails,
  operationsLayer,
  widgetsLayer,
  canvas,
  canvasShell,
  rootNode,
} = elements;
const connectorManager = new ConnectorManager(elements, appConfig);

createOperationList(operationsLayer, primaryTopic.operations);

function pinArraysRightEdge() {
  if (!arraysWidget || !arraysNode || !canvas) return;
  const canvasRect = canvas.getBoundingClientRect();
  const nodeRect = arraysNode.getBoundingClientRect();
  arraysWidget.style.left = "auto";
  arraysWidget.style.right = `${canvasRect.right - nodeRect.right}px`;
  arraysWidget.style.transform = "translateY(-50%)";
}

function releaseArraysRightEdge() {
  arraysWidget?.style.removeProperty("left");
  arraysWidget?.style.removeProperty("right");
  arraysWidget?.style.removeProperty("transform");
}

function collapseBranch(widget) {
  if (!widget?.classList.contains("is-expanded")) return;
  if (widget === arraysWidget) {
    operationsLayer.classList.remove("is-visible");
    arraysNode.setAttribute("aria-expanded", "false");
    arraysWidget.classList.remove("is-expanded");
    if (arraysDetails) arraysDetails.hidden = true;
    releaseArraysRightEdge();
  } else {
    widget.classList.remove("is-expanded");
  }
}

function collapseOtherBranches(activeBranchId) {
  document.querySelectorAll(".branch-widget.is-expanded").forEach((widget) => {
    if (widget.dataset.branchId !== activeBranchId) collapseBranch(widget);
  });
}

function toggleArrays() {
  collapseOtherBranches(arraysWidget.dataset.branchId);
  const isOpen = operationsLayer.classList.toggle("is-visible");
  if (isOpen) pinArraysRightEdge();
  arraysNode.setAttribute("aria-expanded", String(isOpen));
  arraysWidget.classList.toggle("is-expanded", isOpen);
  if (arraysDetails) arraysDetails.hidden = !isOpen;
  if (!isOpen) releaseArraysRightEdge();
  connectorManager.schedule();
}

function toggleOperation(button) {
  operationsLayer.querySelectorAll(".operation-node.is-expanded").forEach((expandedButton) => {
    if (expandedButton === button) return;
    expandedButton.classList.remove("is-expanded");
    expandedButton.setAttribute("aria-expanded", "false");
    expandedButton.querySelector(".operation-details")?.setAttribute("hidden", "");
  });

  const details = button.querySelector(".operation-details");
  const isExpanded = button.classList.toggle("is-expanded");
  button.setAttribute("aria-expanded", String(isExpanded));
  if (details) details.hidden = !isExpanded;
  connectorManager.schedule();
}

function containWidgetScroll(scrollRegion) {
  scrollRegion?.addEventListener("wheel", (event) => {
    event.stopPropagation();
    const scrollTarget = event.target.closest(".arrays-detail-panel, .operation-details, .widget-body");
    if (!scrollTarget || scrollTarget.scrollHeight <= scrollTarget.clientHeight) {
      event.preventDefault();
      return;
    }

    const atTop = scrollTarget.scrollTop <= 0;
    const atBottom = scrollTarget.scrollTop + scrollTarget.clientHeight >= scrollTarget.scrollHeight - 1;
    if ((event.deltaY < 0 && atTop) || (event.deltaY > 0 && atBottom)) event.preventDefault();
  }, { passive: false });
}

arraysWidget?.addEventListener("click", toggleArrays);
canvas?.addEventListener("click", (event) => {
  const branchTrigger = event.target.closest("[data-branch-id]");
  if (!branchTrigger) return;
  collapseOtherBranches(branchTrigger.dataset.branchId);
  connectorManager.schedule();
});
operationsLayer?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-operation-id]");
  if (button) toggleOperation(button);
});

[arraysWidget, operationsLayer, widgetsLayer].forEach(containWidgetScroll);

const resizeObserver = new ResizeObserver(() => connectorManager.schedule());
[canvas, arraysWidget, operationsLayer, rootNode].forEach((element) => element && resizeObserver.observe(element));

canvasShell?.addEventListener("scroll", () => connectorManager.handleScroll(), { passive: true });
window.addEventListener("scroll", () => connectorManager.handleScroll(), { passive: true });
window.addEventListener("resize", () => connectorManager.handleScroll(), { passive: true });
window.addEventListener("load", () => connectorManager.update());
connectorManager.update();
}

bootstrap().catch((error) => {
  console.error("Unable to initialize the DSA revision map.", error);
  const canvas = document.querySelector("#canvas");
  if (!canvas) return;

  const message = document.createElement("div");
  message.className = "app-load-error";
  message.innerHTML = `
    <strong>Start the app through a local static server</strong>
    <span>Chrome blocks curriculum.json when this page is opened directly from file://.</span>
    <code>python3 -m http.server 8000</code>
    <span>Then open http://localhost:8000/</span>
  `;
  canvas.append(message);
});
