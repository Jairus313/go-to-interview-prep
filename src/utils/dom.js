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
