export class ConnectorManager {
  constructor(elements, config) {
    this.elements = elements;
    this.config = config;
    this.lines = [];
    this.scrollFrame = 0;
  }

  clearRootLines() {
    this.lines.splice(0).forEach((line) => line.remove());
  }

  createRootLine(start, end, options = {}) {
    if (!window.LeaderLine) return null;
    const line = new window.LeaderLine(start, end, {
      ...this.config.connectors.root,
      startPlug: "behind",
      zIndex: 0,
      ...options,
    });
    this.lines.push(line);
    return line;
  }

  positionRoot() {
    const { canvas, rootNode } = this.elements;
    if (!canvas || !rootNode) return;
    rootNode.style.left = `${canvas.clientWidth / 2}px`;
    rootNode.style.right = "auto";
  }

  positionTopics() {
    const { canvas, rootNode, topicElements } = this.elements;
    if (!canvas || !rootNode || !topicElements) return;
    const gap = this.config.layout.arraysToRootGap;
    const topicHeight = Math.max(...Object.values(topicElements).map(({ widget }) => widget.offsetHeight));
    const activeTopicId = this.elements.operationsLayer?.dataset.topicId;
    const activeSlot = this.config.layout.topicSlots[activeTopicId] || { slot: 0 };
    const operationHeight = this.elements.operationsLayer?.classList.contains("is-visible")
      ? this.elements.operationsLayer.offsetHeight
      : 0;
    const maximumOffset = Math.max(...Object.entries(topicElements).map(([topicId]) => {
      const slot = this.config.layout.topicSlots[topicId] || { slot: 0 };
      return slot.slot * (topicHeight + gap);
    }));
    const minimumHeight = Math.max(window.innerHeight - 24, 320);
    const topicRequiredHeight = 2 * (maximumOffset + topicHeight / 2 + 24);
    const operationRequiredHeight = 2 * (activeSlot.slot * (topicHeight + gap) + operationHeight / 2 + 24);
    const requiredHeight = Math.max(minimumHeight, topicRequiredHeight, operationRequiredHeight);
    canvas.style.minHeight = String(requiredHeight) + "px";
    const canvasRect = canvas.getBoundingClientRect();
    const rootRect = rootNode.getBoundingClientRect();

    Object.entries(topicElements).forEach(([topicId, topicElement]) => {
      const slot = this.config.layout.topicSlots[topicId] || { side: "left", slot: 0 };
      const widget = topicElement.widget;
      const slotOffset = slot.slot * (topicHeight + gap);
      const center = canvas.clientHeight / 2;
      widget.style.top = `${center + (slot.side === "right" ? slotOffset : -slotOffset)}px`;
      widget.style.transform = "translateY(-50%)";
      if (slot.side === "right") {
        widget.style.left = `${rootRect.right - canvasRect.left + gap}px`;
        widget.style.right = "auto";
      } else {
        widget.style.left = "auto";
        widget.style.right = `${canvasRect.right - rootRect.left + gap}px`;
      }
    });
  }

  positionOperations() {
    const { canvas, topicElements, operationsLayer } = this.elements;
    const topicId = operationsLayer?.dataset.topicId;
    const topicElement = topicId ? topicElements?.[topicId] : null;
    if (!canvas || !topicElement || !operationsLayer?.classList.contains("is-visible")) return;

    const canvasRect = canvas.getBoundingClientRect();
    const topicRect = topicElement.widget.getBoundingClientRect();
    const slot = this.config.layout.topicSlots[topicId] || { side: "left", slot: 0 };
    operationsLayer.style.top = `${topicRect.top - canvasRect.top + topicRect.height / 2}px`;
    operationsLayer.style.transform = "translateY(-50%)";
    if (slot.side === "right") {
      operationsLayer.style.left = `${topicRect.right - canvasRect.left + this.config.layout.operationToArraysGap}px`;
      operationsLayer.style.right = "auto";
    } else {
      operationsLayer.style.left = "auto";
      operationsLayer.style.right = `${canvasRect.right - topicRect.left + this.config.layout.operationToArraysGap}px`;
    }
  }

  update() {
    const { canvas, rootNode, topicElements, operationsLayer, connectorLayer, operationConnectors } = this.elements;
    this.clearRootLines();
    operationConnectors?.replaceChildren();
    if (!rootNode || !topicElements) return;

    this.positionRoot();
    this.positionTopics();

    Object.entries(topicElements).forEach(([topicId, topicElement]) => {
      const slot = this.config.layout.topicSlots[topicId] || { side: "left", slot: 0 };
      const anchor = topicElement.widget.classList.contains("is-expanded") ? topicElement.widget : topicElement.node;
      this.createRootLine(
        rootNode,
        anchor,
        slot.side === "right"
          ? { startSocket: "right", endSocket: "left" }
          : { startSocket: "left", endSocket: "right" },
      );
    });

    if (!operationsLayer?.classList.contains("is-visible")) return;
    this.positionOperations();
    if (!connectorLayer || !operationConnectors || !canvas) return;

    const topicId = operationsLayer.dataset.topicId;
    const topicElement = topicElements[topicId];
    if (!topicElement) return;
    const canvasRect = canvas.getBoundingClientRect();
    const anchorRect = topicElement.widget.getBoundingClientRect();
    const slot = this.config.layout.topicSlots[topicId] || { side: "left", slot: 0 };
    const isRightBranch = slot.side === "right";
    const hubX = (isRightBranch ? anchorRect.right : anchorRect.left) - canvasRect.left;
    const hubY = anchorRect.top - canvasRect.top + anchorRect.height / 2;
    const { curveRatio, minimumCurve, maximumCurve, markerId } = this.config.connectors.operationFan;

    operationsLayer.querySelectorAll(".operation-node").forEach((operationNode) => {
      const operationRect = operationNode.getBoundingClientRect();
      const endX = (isRightBranch ? operationRect.left : operationRect.right) - canvasRect.left;
      const endY = operationRect.top - canvasRect.top + operationRect.height / 2;
      const distance = Math.abs(hubX - endX);
      const curve = Math.max(minimumCurve, Math.min(maximumCurve, distance * curveRatio));
      const startControlX = hubX + (isRightBranch ? curve : -curve);
      const endControlX = endX + (isRightBranch ? -curve : curve);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M ${hubX} ${hubY} C ${startControlX} ${hubY}, ${endControlX} ${endY}, ${endX} ${endY}`);
      path.setAttribute("marker-end", `url(#${markerId})`);
      operationConnectors.append(path);
    });
  }

  schedule() {
    requestAnimationFrame(() => {
      this.update();
      requestAnimationFrame(() => this.lines.forEach((line) => line.position()));
    });
  }

  handleScroll() {
    if (this.scrollFrame) return;
    this.scrollFrame = requestAnimationFrame(() => {
      this.scrollFrame = 0;
      this.update();
      this.lines.forEach((line) => line.position());
    });
  }
}

