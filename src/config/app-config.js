/**
 * Single source of truth for canvas geometry and connector behavior.
 * Keep visual tuning here instead of scattering magic numbers through the UI.
 */
export const appConfig = Object.freeze({
  layout: Object.freeze({
    canvasMinWidth: 2240,
    operationToArraysGap: 90,
    arraysToRootGap: 90,
    operationColumnWidth: 280,
    operationColumnGap: 10,
    operationCollapsedWidth: 160,
    operationCollapsedHeight: 32,
    operationExpandedHeight: 148,
    topicSlots: Object.freeze({}),
  }),
  connectors: Object.freeze({
    root: Object.freeze({
      provider: "leader-line",
      path: "fluid",
      color: "#18232d",
      size: 1,
      endPlug: "arrow1",
    }),
    operationFan: Object.freeze({
      provider: "svg",
      path: "bezier",
      color: "#18232d",
      strokeWidth: 1,
      markerId: "operationArrow",
      curveRatio: 0.42,
      minimumCurve: 70,
      maximumCurve: 180,
    }),
  }),
});

export function createRuntimeConfig(topics) {
  const leftCount = Math.ceil(topics.length / 2);
  const topicSlots = Object.fromEntries(topics.map((topic, index) => {
    const isLeft = index < leftCount;
    return [topic.id, Object.freeze({
      side: isLeft ? "left" : "right",
      slot: isLeft ? index : index - leftCount,
    })];
  }));

  return Object.freeze({
    ...appConfig,
    layout: Object.freeze({
      ...appConfig.layout,
      topicSlots: Object.freeze(topicSlots),
    }),
  });
}

export function applyCssConfig(documentRef = document) {
  const root = documentRef.documentElement;
  const { layout } = appConfig;
  root.style.setProperty("--canvas-min-width", `${layout.canvasMinWidth}px`);
  root.style.setProperty("--operation-column-width", `${layout.operationColumnWidth}px`);
  root.style.setProperty("--operation-column-gap", `${layout.operationColumnGap}px`);
  root.style.setProperty("--operation-collapsed-width", `${layout.operationCollapsedWidth}px`);
  root.style.setProperty("--operation-collapsed-height", `${layout.operationCollapsedHeight}px`);
  root.style.setProperty("--operation-expanded-height", `${layout.operationExpandedHeight}px`);
}
