export function getAppElements(documentRef = document) {
  return Object.freeze({
    canvas: documentRef.querySelector("#canvas"),
    canvasShell: documentRef.querySelector(".canvas-shell"),
    rootNode: documentRef.querySelector(".root-node"),
    arraysNode: documentRef.querySelector(".arrays-node"),
    arraysWidget: documentRef.querySelector("#arraysWidget"),
    arraysDetails: documentRef.querySelector("#arraysDetails"),
    operationsLayer: documentRef.querySelector("#arraysOperations"),
    widgetsLayer: documentRef.querySelector("#revisionWidgets"),
    connectorLayer: documentRef.querySelector("#connectorLayer"),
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
