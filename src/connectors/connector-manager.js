export class ConnectorManager {
  constructor(elements, config) {
    this.elements = elements;
    this.config = config;
    this.lines = [];
    this.scrollFrame = 0;
  }

  clearRootLines() {
    this.lines.splice(0).forEach((line) => line.remove());
    this.elements.rootConnectors?.replaceChildren();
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
    const {
      arraysToRootGap: gap,
      topicRowGap,
      canvasVerticalPadding,
      canvasHorizontalPadding,
      operationToArraysGap,
    } = this.config.layout;
    const topicWidgets = Object.values(topicElements).map(({ widget }) => widget);
    const topicHeight = Math.max(1, ...topicWidgets.map((widget) => widget.offsetHeight));
    const activeTopicId = this.elements.operationsLayer?.dataset.topicId;
    const activeSlot = this.config.layout.topicSlots[activeTopicId] || { rowOffset: 0 };
    const activeSide = this.config.layout.topicSlots[activeTopicId]?.side;
    const topicWidths = Object.entries(topicElements).reduce((widths, [topicId, { widget }]) => {
      const side = this.config.layout.topicSlots[topicId]?.side || "left";
      widths[side] = Math.max(widths[side], widget.offsetWidth);
      return widths;
    }, { left: 0, right: 0 });
    const operationsLayer = this.elements.operationsLayer;
    const operationVisible = operationsLayer?.classList.contains("is-visible")
      && operationsLayer.childElementCount > 0;
    const renderedOperationWidth = operationVisible
      ? operationsLayer.offsetWidth
      : 0;
    const operationExtent = operationVisible
      ? operationToArraysGap + renderedOperationWidth
      : 0;
    const leftExtent = topicWidths.left + gap + (activeSide === "left" ? operationExtent : 0);
    const rightExtent = topicWidths.right + gap + (activeSide === "right" ? operationExtent : 0);
    const rootWidth = rootNode.offsetWidth;
    const viewportWidth = this.elements.canvasShell?.clientWidth || window.innerWidth;
    const maximumBranchExtent = Math.max(leftExtent, rightExtent);
    const requiredWidth = Math.max(
      viewportWidth,
      rootWidth + maximumBranchExtent * 2 + canvasHorizontalPadding * 2,
    );
    const operationHeight = this.elements.operationsLayer?.classList.contains("is-visible")
      ? this.elements.operationsLayer.offsetHeight
      : 0;
    const maximumRowOffset = Math.max(0, ...Object.values(this.config.layout.topicSlots)
      .map(({ rowOffset = 0 }) => Math.abs(rowOffset)));
    const rowPitch = topicHeight + topicRowGap;
    const maximumTopicExtent = maximumRowOffset * rowPitch + topicHeight / 2;
    const maximumOperationExtent = Math.abs(activeSlot.rowOffset || 0) * rowPitch + operationHeight / 2;
    const minimumHeight = Math.max(window.innerHeight - 24, 320);
    const requiredHeight = Math.max(
      minimumHeight,
      2 * (Math.max(maximumTopicExtent, maximumOperationExtent) + canvasVerticalPadding),
    );
    canvas.style.minWidth = `${Math.ceil(requiredWidth)}px`;
    canvas.style.minHeight = String(requiredHeight) + "px";
    this.positionRoot();
    const canvasRect = canvas.getBoundingClientRect();
    const rootRect = rootNode.getBoundingClientRect();

    Object.entries(topicElements).forEach(([topicId, topicElement]) => {
      const slot = this.config.layout.topicSlots[topicId] || { side: "left", rowOffset: 0 };
      const widget = topicElement.widget;
      const slotOffset = (slot.rowOffset || 0) * rowPitch;
      const center = canvas.clientHeight / 2;
      widget.style.top = `${center + slotOffset}px`;
      widget.style.transform = "translateY(-50%)";
      widget.dataset.rowOffset = String(slot.rowOffset || 0);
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
    const { canvas, rootNode, topicElements, operationsLayer, connectorLayer, operationConnectors, rootConnectors } = this.elements;
    this.clearRootLines();
    operationConnectors?.replaceChildren();
    if (!rootNode || !topicElements) return;

    this.positionRoot();
    this.positionTopics();

    Object.entries(topicElements).forEach(([topicId, topicElement]) => {
      const slot = this.config.layout.topicSlots[topicId] || { side: "left", rowOffset: 0 };
      const anchor = topicElement.widget.classList.contains("is-expanded") ? topicElement.widget : topicElement.node;
      this.createRootConnector(rootNode, anchor, slot.side, slot.rowOffset || 0, rootConnectors, canvas);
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

  createRootConnector(rootNode, anchor, side, rowOffset, rootConnectors, canvas) {
    if (!rootConnectors || !canvas) return;
    const canvasRect = canvas.getBoundingClientRect();
    const rootRect = rootNode.getBoundingClientRect();
    const anchorRect = anchor.getBoundingClientRect();
    const isRight = side === "right";
    const startX = (isRight ? rootRect.right : rootRect.left) - canvasRect.left;
    const endX = (isRight ? anchorRect.left : anchorRect.right) - canvasRect.left;
    const startY = rootRect.top - canvasRect.top + rootRect.height / 2;
    const endY = anchorRect.top - canvasRect.top + anchorRect.height / 2;
    const {
      curveRatio,
      minimumCurve,
      maximumCurve,
      minimumVerticalControlRatio,
      maximumVerticalControlRatio,
    } = this.config.connectors.rootFallback;
    const curve = Math.max(minimumCurve, Math.min(maximumCurve, Math.abs(endX - startX) * curveRatio));
    const verticalDistance = Math.abs(endY - startY);
    const verticalRange = Math.max(1, canvas.clientHeight * 0.45);
    const verticalProgress = Math.min(1, verticalDistance / verticalRange);
    const verticalControlRatio = minimumVerticalControlRatio
      + (maximumVerticalControlRatio - minimumVerticalControlRatio) * verticalProgress;
    const verticalDelta = endY - startY;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const startControlX = startX + (isRight ? curve : -curve);
    const endControlX = endX + (isRight ? -curve : curve);
    const startControlY = startY + verticalDelta * verticalControlRatio;
    const endControlY = endY - verticalDelta * verticalControlRatio;
    path.setAttribute("d", `M ${startX} ${startY} C ${startControlX} ${startControlY}, ${endControlX} ${endControlY}, ${endX} ${endY}`);
    path.setAttribute("marker-end", "url(#operationArrow)");
    path.dataset.rowOffset = String(rowOffset);
    rootConnectors.append(path);
  }

  schedule(postUpdate) {
    requestAnimationFrame(() => {
      this.update();
      postUpdate?.();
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

