import { applyCssConfig, createRuntimeConfig } from "./config/app-config.js?v=17";
import { loadCurriculum } from "./data/curriculum-loader.js?v=7";
import { ConnectorManager } from "./connectors/connector-manager.js?v=17";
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
let revealGeneration = 0;
let pendingReveal = null;
let fontRevealToken = null;

const MAX_REVEAL_ATTEMPTS = 8;
const STABLE_REVEAL_FRAMES = 2;

function cancelPendingReveal() {
  revealGeneration += 1;
  if (pendingReveal?.settleFrame) cancelAnimationFrame(pendingReveal.settleFrame);
  pendingReveal = null;
  invalidateFontRevealToken();
}

function getShellViewport() {
  if (!canvasShell) return null;
  const shellRect = canvasShell.getBoundingClientRect();
  const left = shellRect.left + canvasShell.clientLeft;
  const top = shellRect.top + canvasShell.clientTop;
  return {
    left,
    top,
    width: canvasShell.clientWidth,
    height: canvasShell.clientHeight,
  };
}

function getShellRelativeCenter(element) {
  const viewport = getShellViewport();
  if (!viewport || !element) return null;
  const rect = element.getBoundingClientRect();
  return {
    x: rect.left - viewport.left + rect.width / 2,
    y: rect.top - viewport.top + rect.height / 2,
  };
}

function beginReveal({ topicId, operationId = null, element, expectedTopicExpanded, expectedOperationExpanded = null }) {
  cancelPendingReveal();
  const request = {
    generation: revealGeneration,
    topicId,
    operationId,
    element,
    expectedTopicExpanded,
    expectedOperationExpanded,
    anchorCenter: getShellRelativeCenter(element),
    attempts: 0,
    stableFrames: 0,
    lastSignature: "",
    layoutQueued: false,
    settleFrame: 0,
    fontsRequested: false,
    hasApplied: false,
  };
  pendingReveal = request;
  return request;
}

function isCurrentReveal(request) {
  return Boolean(request)
    && pendingReveal === request
    && request.generation === revealGeneration
    && canvasShell?.isConnected;
}

function getRevealTarget(request) {
  const topicElement = topicElements[request.topicId];
  if (!topicElement?.widget || !topicElement.widget.isConnected) return null;

  const topicIsExpanded = topicElement.widget.classList.contains("is-expanded")
    && !topicElement.details?.hidden;
  if (topicIsExpanded !== request.expectedTopicExpanded
    || topicElement.node?.getAttribute("aria-expanded") !== String(request.expectedTopicExpanded)) return null;

  if (!request.operationId) {
    if (topicElement.widget !== request.element) return null;
    if (request.expectedTopicExpanded && activeTopicId !== request.topicId) return null;
    if (!request.expectedTopicExpanded
      && (activeTopicId === request.topicId || operationsLayer?.classList.contains("is-visible"))) return null;
    return {
      primary: topicElement.widget,
      topicWidget: topicElement.widget,
      operationNodes: operationsLayer?.classList.contains("is-visible")
        && operationsLayer.dataset.topicId === request.topicId
        ? [...operationsLayer.querySelectorAll(".operation-node")]
        : [],
    };
  }

  if (activeTopicId !== request.topicId
    || operationsLayer?.dataset.topicId !== request.topicId
    || !operationsLayer.classList.contains("is-visible")) return null;
  const operationButton = [...operationsLayer.querySelectorAll(".operation-node")]
    .find((candidate) => candidate.dataset.operationId === request.operationId);
  if (!operationButton
    || !operationButton.isConnected
    || operationButton !== request.element
    || operationButton.classList.contains("is-expanded") !== request.expectedOperationExpanded
    || operationButton.getAttribute("aria-expanded") !== String(request.expectedOperationExpanded)) return null;

  return {
    primary: operationButton,
    topicWidget: topicElement.widget,
    operationNodes: [...operationsLayer.querySelectorAll(".operation-node")],
  };
}

function getShellRect(element, viewport) {
  const rect = element?.getBoundingClientRect();
  if (!rect || rect.width <= 0 || rect.height <= 0) return null;
  return {
    left: rect.left - viewport.left,
    right: rect.right - viewport.left,
    top: rect.top - viewport.top,
    bottom: rect.bottom - viewport.top,
    width: rect.width,
    height: rect.height,
  };
}

function getFittingRange(start, end, viewportSize) {
  if (end - start > viewportSize) return null;
  return [end - viewportSize, start];
}

function getPrimaryRange(start, end, viewportSize) {
  return end - start > viewportSize ? [start, start] : [end - viewportSize, start];
}

function intersectRanges(first, second) {
  const start = Math.max(first[0], second[0]);
  const end = Math.min(first[1], second[1]);
  return start <= end ? [start, end] : null;
}

function clamp(value, range) {
  return Math.min(range[1], Math.max(range[0], value));
}

function calculateAxisDelta({ primary, related, viewportSize, scrollOffset, maxScroll, preferredCenter, axis }) {
  const start = axis === "x" ? primary.left : primary.top;
  const end = axis === "x" ? primary.right : primary.bottom;
  const legalRange = [-scrollOffset, maxScroll - scrollOffset];
  const primaryRange = intersectRanges(
    getPrimaryRange(start, end, viewportSize),
    legalRange,
  ) || [clamp(start, legalRange), clamp(start, legalRange)];
  let feasibleRange = primaryRange;
  let fallbackRect = null;

  for (const rect of related) {
    const relatedStart = axis === "x" ? rect.left : rect.top;
    const relatedEnd = axis === "x" ? rect.right : rect.bottom;
    const relatedRange = getFittingRange(relatedStart, relatedEnd, viewportSize);
    if (!relatedRange) continue;
    const nextRange = intersectRanges(feasibleRange, relatedRange);
    if (nextRange) {
      feasibleRange = nextRange;
    } else if (!fallbackRect) {
      fallbackRect = rect;
    }
  }

  const primaryCenter = (start + end) / 2;
  const preferredDelta = preferredCenter == null ? 0 : primaryCenter - preferredCenter;
  let delta = clamp(preferredDelta, feasibleRange);
  if (fallbackRect) {
    const fallbackStart = axis === "x" ? fallbackRect.left : fallbackRect.top;
    const fallbackEnd = axis === "x" ? fallbackRect.right : fallbackRect.bottom;
    const fallbackCenter = (fallbackStart + fallbackEnd) / 2;
    if (fallbackCenter !== primaryCenter) {
      delta = fallbackCenter < primaryCenter ? feasibleRange[1] : feasibleRange[0];
    }
  }
  return delta;
}

function getRevealRects(request, target, viewport) {
  const primary = getShellRect(target.primary, viewport);
  const topic = getShellRect(target.topicWidget, viewport);
  const operationRects = target.operationNodes
    .filter((node) => node !== target.primary)
    .map((node) => ({ node, rect: getShellRect(node, viewport) }))
    .filter(({ rect }) => rect);
  if (!primary || !topic && request.operationId) return null;

  const related = request.operationId
    ? [topic, ...operationRects
      .sort(({ rect: first }, { rect: second }) => (
        Math.abs((first.left + first.right) / 2 - (primary.left + primary.right) / 2)
        - Math.abs((second.left + second.right) / 2 - (primary.left + primary.right) / 2)
      ))
      .map(({ rect }) => rect)]
    : operationRects
      .sort(({ rect: first }, { rect: second }) => (
        Math.abs((first.left + first.right) / 2 - (primary.left + primary.right) / 2)
        + Math.abs((first.top + first.bottom) / 2 - (primary.top + primary.bottom) / 2)
        - Math.abs((second.left + second.right) / 2 - (primary.left + primary.right) / 2)
        - Math.abs((second.top + second.bottom) / 2 - (primary.top + primary.bottom) / 2)
      ))
      .map(({ rect }) => rect);

  return { primary, related: related.filter(Boolean) };
}

function getRevealSignature(target, viewport) {
  const elements = [target.primary, target.topicWidget, ...target.operationNodes];
  return [viewport.width, viewport.height, canvasShell.scrollLeft, canvasShell.scrollTop, ...elements.map((element) => {
    const rect = element.getBoundingClientRect();
    return [rect.left, rect.top, rect.right, rect.bottom].map((value) => value.toFixed(2)).join(",");
  })].join("|");
}

function retireReveal(request) {
  if (pendingReveal !== request) return;
  if (request.settleFrame) cancelAnimationFrame(request.settleFrame);
  pendingReveal = null;
}

function invalidateFontRevealToken(token = fontRevealToken) {
  if (!token) return;
  token.cancelled = true;
  if (fontRevealToken === token) fontRevealToken = null;
}

function isValidFontRevealToken(token) {
  return fontRevealToken === token
    && !token.cancelled
    && token.generation === revealGeneration;
}

function scheduleFontRevealCorrection(token) {
  if (!isValidFontRevealToken(token) || token.correctionQueued) return;
  const request = token.request;
  if (!getRevealTarget(request)) {
    invalidateFontRevealToken(token);
    return;
  }
  token.correctionQueued = true;
  connectorManager.schedule(() => {
    if (!isValidFontRevealToken(token)) return;
    token.correctionQueued = false;
    const viewport = getShellViewport();
    const target = getRevealTarget(request);
    const rects = target && viewport ? getRevealRects(request, target, viewport) : null;
    if (rects && viewport.width > 0 && viewport.height > 0) {
      applyRevealCorrection(request, rects, viewport);
    }
    invalidateFontRevealToken(token);
  });
}

function armFontReadyReveal(request) {
  const fonts = document.fonts;
  if (request.fontsRequested || !fonts?.ready || fonts.status !== "loading") return;
  request.fontsRequested = true;
  const token = {
    request,
    generation: revealGeneration,
    cancelled: false,
    correctionQueued: false,
  };
  fontRevealToken = token;
  fonts.ready.then(() => {
    scheduleFontRevealCorrection(token);
  });
}

function scheduleRevealRetry(request) {
  if (!isCurrentReveal(request) || request.attempts >= MAX_REVEAL_ATTEMPTS) {
    retireReveal(request);
    return;
  }
  armFontReadyReveal(request);
  request.settleFrame = requestAnimationFrame(() => {
    request.settleFrame = 0;
    if (isCurrentReveal(request)) queueRevealLayout(request);
  });
}

function scheduleRevealSettle(request) {
  if (!isCurrentReveal(request)) return;
  request.settleFrame = requestAnimationFrame(() => {
    request.settleFrame = 0;
    if (!isCurrentReveal(request)) return;
    const viewport = getShellViewport();
    const target = getRevealTarget(request);
    const rects = target && viewport ? getRevealRects(request, target, viewport) : null;
    if (!rects) {
      scheduleRevealRetry(request);
      return;
    }
    const signature = getRevealSignature(target, viewport);
    if (signature !== request.lastSignature) {
      if (request.attempts >= MAX_REVEAL_ATTEMPTS) {
        retireReveal(request);
        return;
      }
      request.stableFrames = 0;
      queueRevealLayout(request);
      return;
    }
    request.stableFrames += 1;
    if (request.attempts >= MAX_REVEAL_ATTEMPTS) {
      retireReveal(request);
      return;
    }
    if (request.stableFrames >= STABLE_REVEAL_FRAMES) {
      retireReveal(request);
      return;
    }
    scheduleRevealSettle(request);
  });
}

function revealAfterLayout(request) {
  if (!isCurrentReveal(request)) return;
  if (request.attempts >= MAX_REVEAL_ATTEMPTS) {
    retireReveal(request);
    return;
  }
  request.attempts += 1;
  const viewport = getShellViewport();
  const target = getRevealTarget(request);
  const rects = target && viewport ? getRevealRects(request, target, viewport) : null;
  if (!rects || viewport.width <= 0 || viewport.height <= 0) {
    scheduleRevealRetry(request);
    return;
  }
  armFontReadyReveal(request);

  applyRevealCorrection(request, rects, viewport);
  request.lastSignature = getRevealSignature(target, viewport);
  request.stableFrames = 0;
  scheduleRevealSettle(request);
}

function applyRevealCorrection(request, rects, viewport) {
  const maxScrollLeft = Math.max(0, canvasShell.scrollWidth - canvasShell.clientWidth);
  const maxScrollTop = Math.max(0, canvasShell.scrollHeight - canvasShell.clientHeight);
  const horizontalDelta = calculateAxisDelta({
    primary: rects.primary,
    related: rects.related,
    viewportSize: viewport.width,
    scrollOffset: canvasShell.scrollLeft,
    maxScroll: maxScrollLeft,
    preferredCenter: request.hasApplied ? null : request.anchorCenter?.x,
    axis: "x",
  });
  const verticalDelta = calculateAxisDelta({
    primary: rects.primary,
    related: rects.related,
    viewportSize: viewport.height,
    scrollOffset: canvasShell.scrollTop,
    maxScroll: maxScrollTop,
    preferredCenter: request.hasApplied ? null : request.anchorCenter?.y,
    axis: "y",
  });
  const nextScrollLeft = clamp(canvasShell.scrollLeft + horizontalDelta, [0, maxScrollLeft]);
  const nextScrollTop = clamp(canvasShell.scrollTop + verticalDelta, [0, maxScrollTop]);
  const changed = Math.abs(nextScrollLeft - canvasShell.scrollLeft) > 0.5
    || Math.abs(nextScrollTop - canvasShell.scrollTop) > 0.5;
  if (changed) {
    canvasShell.scrollTo({ left: nextScrollLeft, top: nextScrollTop, behavior: "auto" });
    connectorManager.handleScroll();
  }
  request.hasApplied = true;
  request.anchorCenter = null;
}

function queueRevealLayout(request = pendingReveal) {
  if (!isCurrentReveal(request) || request.layoutQueued) return;
  if (request.settleFrame) {
    cancelAnimationFrame(request.settleFrame);
    request.settleFrame = 0;
  }
  request.layoutQueued = true;
  connectorManager.schedule(() => {
    request.layoutQueued = false;
    if (isCurrentReveal(request)) revealAfterLayout(request);
  });
}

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
  const isClosing = activeTopicId === topicId;
  const revealRequest = beginReveal({
    topicId,
    element: topicElement.widget,
    expectedTopicExpanded: !isClosing,
  });
  if (isClosing) {
    collapseTopic(topicId);
    closeOperations();
    queueRevealLayout(revealRequest);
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
  queueRevealLayout(revealRequest);
}

function toggleOperation(button) {
  const topicId = activeTopicId;
  if (!topicId || !button?.dataset.operationId) return;
  const willExpand = !button.classList.contains("is-expanded");
  const revealRequest = beginReveal({
    topicId,
    operationId: button.dataset.operationId,
    element: button,
    expectedTopicExpanded: true,
    expectedOperationExpanded: willExpand,
  });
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
  queueRevealLayout(revealRequest);
}

Object.values(topicElements).forEach(({ widget }) => {
  widget.addEventListener("click", () => toggleTopic(widget.dataset.branchId));
});
operationsLayer?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-operation-id]");
  if (button) toggleOperation(button);
});

[operationsLayer, widgetsLayer, ...Object.values(topicElements).map(({ widget }) => widget)].forEach(containWidgetScroll);

function isScrollbarPointer(event) {
  const viewport = getShellViewport();
  if (!viewport) return false;
  const shellRect = canvasShell.getBoundingClientRect();
  const scrollbarLeft = viewport.left + viewport.width;
  const scrollbarTop = viewport.top + viewport.height;
  return event.clientX >= scrollbarLeft
    || event.clientY >= scrollbarTop
    || event.target === canvasShell && (event.clientX >= shellRect.right || event.clientY >= shellRect.bottom);
}

canvasShell?.addEventListener("wheel", () => cancelPendingReveal(), { passive: true });
canvasShell?.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch" || isScrollbarPointer(event)) cancelPendingReveal();
}, { passive: true });
canvasShell?.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"].includes(event.key)) {
    cancelPendingReveal();
  }
}, true);

const resizeObserver = new ResizeObserver(() => {
  if (pendingReveal) queueRevealLayout();
  else connectorManager.schedule();
});
[canvas, operationsLayer, rootNode, ...Object.values(topicElements).map(({ widget }) => widget)]
  .forEach((element) => element && resizeObserver.observe(element));

canvasShell?.addEventListener("scroll", () => connectorManager.handleScroll(), { passive: true });
window.addEventListener("scroll", () => connectorManager.handleScroll(), { passive: true });
window.addEventListener("resize", () => {
  if (pendingReveal) queueRevealLayout();
  else connectorManager.handleScroll();
}, { passive: true });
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
