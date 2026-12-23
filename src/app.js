import { applyCssConfig, createRuntimeConfig } from "./config/app-config.js?v=8";
import { loadCurriculum } from "./data/curriculum-loader.js?v=7";
import { ConnectorManager } from "./connectors/connector-manager.js?v=7";
import { createOperationList } from "./components/operation-list.js?v=7";
import { renderMindMap } from "./components/mind-map.js?v=7";
import { getAppElements } from "./utils/dom.js?v=7";

applyCssConfig();

function containWidgetScroll(scrollRegion) {
  scrollRegion?.addEventListener("wheel", (event) => {
    event.stopPropagation();
    const scrollTarget = event.target.closest(".topic-detail-panel, .operation-details, .widget-body");
    if (!scrollTarget || scrollTarget.scrollHeight <= scrollTarget.clientHeight) {
      event.preventDefault();
      return;
    }

    const atTop = scrollTarget.scrollTop <= 0;
    const atBottom = scrollTarget.scrollTop + scrollTarget.clientHeight >= scrollTarget.scrollHeight - 1;
    if ((event.deltaY < 0 && atTop) || (event.deltaY > 0 && atBottom)) event.preventDefault();
  }, { passive: false });
}

async function bootstrap() {
const curriculum = await loadCurriculum();
const runtimeConfig = createRuntimeConfig(curriculum.topics);
const nodesLayer = document.querySelector("#mindMapNodes");
const rootTitle = document.querySelector(".root-title");
renderMindMap(nodesLayer, curriculum);
rootTitle.textContent = curriculum.root.title;

const elements = getAppElements();
const {
  topicElements,
  operationsLayer,
  widgetsLayer,
  canvas,
  canvasShell,
  rootNode,
} = elements;
const connectorManager = new ConnectorManager(elements, runtimeConfig);
const topicsById = new Map(curriculum.topics.map((topic) => [topic.id, topic]));
let activeTopicId = null;

function collapseTopic(topicId) {
  const topicElement = topicElements[topicId];
  if (!topicElement) return;
  topicElement.widget.classList.remove("is-expanded");
  topicElement.node.setAttribute("aria-expanded", "false");
  topicElement.details.hidden = true;
}

function closeOperations() {
  operationsLayer.classList.remove("is-visible");
  operationsLayer.replaceChildren();
  operationsLayer.dataset.topicId = "";
  operationsLayer.dataset.side = "";
  operationsLayer.setAttribute("aria-label", "Operation topics");
  activeTopicId = null;
}

function toggleTopic(topicId) {
  const topic = topicsById.get(topicId);
  const topicElement = topicElements[topicId];
  if (!topic || !topicElement) return;
  if (activeTopicId === topicId) {
    collapseTopic(topicId);
    closeOperations();
    connectorManager.schedule();
    return;
  }
  Object.keys(topicElements).forEach((candidateId) => {
    if (candidateId !== topicId) collapseTopic(candidateId);
  });
  operationsLayer.replaceChildren();
  createOperationList(operationsLayer, topic.operations);
  operationsLayer.dataset.topicId = topicId;
  operationsLayer.dataset.side = runtimeConfig.layout.topicSlots[topicId].side;
  operationsLayer.setAttribute("aria-label", topic.title + " operations");
  operationsLayer.classList.add("is-visible");
  topicElement.widget.classList.add("is-expanded");
  topicElement.node.setAttribute("aria-expanded", "true");
  topicElement.details.hidden = false;
  activeTopicId = topicId;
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

Object.values(topicElements).forEach(({ widget }) => {
  widget.addEventListener("click", () => toggleTopic(widget.dataset.branchId));
});
operationsLayer?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-operation-id]");
  if (button) toggleOperation(button);
});

[operationsLayer, widgetsLayer, ...Object.values(topicElements).map(({ widget }) => widget)].forEach(containWidgetScroll);

const resizeObserver = new ResizeObserver(() => connectorManager.schedule());
[canvas, operationsLayer, rootNode, ...Object.values(topicElements).map(({ widget }) => widget)]
  .forEach((element) => element && resizeObserver.observe(element));

canvasShell?.addEventListener("scroll", () => connectorManager.handleScroll(), { passive: true });
window.addEventListener("scroll", () => connectorManager.handleScroll(), { passive: true });
window.addEventListener("resize", () => connectorManager.handleScroll(), { passive: true });
window.addEventListener("load", () => connectorManager.update());
connectorManager.update();
}

try {
  await bootstrap();
} catch (error) {
  console.error("Unable to initialize the DSA revision map.", error);
  const canvas = document.querySelector("#canvas");
  if (!canvas) {
    console.error("Canvas not found.");
  } else {

  const message = document.createElement("div");
  message.className = "app-load-error";
  message.innerHTML = `
    <strong>Start the app through a local static server</strong>
    <span>Chrome blocks curriculum.json when this page is opened directly from file://.</span>
    <code>python3 -m http.server 8000</code>
    <span>Then open http://localhost:8000/</span>
  `;
    canvas.append(message);
  }
}
