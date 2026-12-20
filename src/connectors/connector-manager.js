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
    const canvasRect = canvas.getBoundingClientRect();
    rootNode.style.left = `${canvasRect.width / 2}px`;
    rootNode.style.right = "auto";
  }

  positionArrays() {
    const { canvas, rootNode, arraysWidget } = this.elements;
    if (!canvas || !rootNode || !arraysWidget) return;
    const canvasRect = canvas.getBoundingClientRect();
    const rootRect = rootNode.getBoundingClientRect();
    const arraysRight = rootRect.left - this.config.layout.arraysToRootGap;
    arraysWidget.style.left = "auto";
    arraysWidget.style.right = `${canvasRect.right - arraysRight}px`;
    arraysWidget.style.transform = "translateY(-50%)";
  }

  positionOperations() {
    const { canvas, arraysWidget, operationsLayer } = this.elements;
    if (!canvas || !arraysWidget || !operationsLayer?.classList.contains("is-visible")) return;
    const canvasRect = canvas.getBoundingClientRect();
    const arraysRect = arraysWidget.getBoundingClientRect();
    const operationWidth = operationsLayer.getBoundingClientRect().width;
    const left = Math.max(24, arraysRect.left - canvasRect.left - operationWidth - this.config.layout.operationToArraysGap);
    operationsLayer.style.left = `${left}px`;
  }

  update() {
    const { canvas, rootNode, arraysNode, arraysWidget, operationsLayer, connectorLayer, operationConnectors } = this.elements;
    this.clearRootLines();
    operationConnectors?.replaceChildren();
    if (!window.LeaderLine || !rootNode || !arraysNode) return;

    const arraysAnchor = arraysWidget?.classList.contains("is-expanded") ? arraysWidget : arraysNode;
    this.positionRoot();
    this.positionArrays();
    this.createRootLine(rootNode, arraysAnchor, { startSocket: "left", endSocket: "right" });
    if (!operationsLayer?.classList.contains("is-visible")) return;
    this.positionOperations();
    if (!connectorLayer || !operationConnectors || !canvas) return;

    const canvasRect = canvas.getBoundingClientRect();
    const arraysAnchorRect = arraysAnchor.getBoundingClientRect();
    const hubX = arraysAnchorRect.left - canvasRect.left;
    const hubY = arraysAnchorRect.top - canvasRect.top + arraysAnchorRect.height / 2;
    const { curveRatio, minimumCurve, maximumCurve, markerId } = this.config.connectors.operationFan;

    operationsLayer.querySelectorAll(".operation-node").forEach((operationNode) => {
      const operationRect = operationNode.getBoundingClientRect();
      const endX = operationRect.right - canvasRect.left;
      const endY = operationRect.top - canvasRect.top + operationRect.height / 2;
      const curve = Math.max(minimumCurve, Math.min(maximumCurve, (hubX - endX) * curveRatio));
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M ${hubX} ${hubY} C ${hubX - curve} ${hubY}, ${endX + curve} ${endY}, ${endX} ${endY}`);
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
