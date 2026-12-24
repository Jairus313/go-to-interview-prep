export function getAppElements(documentRef = document) {
  const topicElements = [...documentRef.querySelectorAll(".branch-widget")].reduce((elements, widget) => {
    const topicId = widget.dataset.branchId;
    elements[topicId] = {
      widget,
      node: widget.querySelector(".topic-node"),
      details: widget.querySelector(".topic-detail-panel"),
    };
    return elements;
  }, {});

  return Object.freeze({
    canvas: documentRef.querySelector("#canvas"),
    canvasShell: documentRef.querySelector(".canvas-shell"),
    rootNode: documentRef.querySelector(".root-node"),
    topicElements: Object.freeze(topicElements),
    operationsLayer: documentRef.querySelector("#operationsLayer"),
    widgetsLayer: documentRef.querySelector("#revisionWidgets"),
    connectorLayer: documentRef.querySelector("#connectorLayer"),
    rootConnectors: documentRef.querySelector("#rootConnectors"),
    operationConnectors: documentRef.querySelector("#operationConnectors"),
  });
}

export function decodeEscapedText(value) {
  return String(value).replace(/\\(u[0-9a-fA-F]{4}|[nrtbfv])/g, (match, escape) => {
    if (escape.startsWith("u")) return String.fromCodePoint(Number.parseInt(escape.slice(1), 16));

    return {
      n: "\n",
      r: "\r",
      t: "\t",
      b: "\b",
      f: "\f",
      v: "\v",
    }[escape];
  });
}
