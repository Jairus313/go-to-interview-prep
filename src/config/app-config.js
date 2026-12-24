/**
 * Single source of truth for canvas geometry and connector behavior.
 * Keep visual tuning here instead of scattering magic numbers through the UI.
 */
export const appConfig = Object.freeze({
  layout: Object.freeze({
    canvasMinWidth: 0,
    canvasHorizontalPadding: 48,
    topicRowGap: 90,
    canvasVerticalPadding: 32,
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
    rootFallback: Object.freeze({
      curveRatio: 0.38,
      minimumCurve: 90,
      maximumCurve: 240,
      minimumVerticalControlRatio: 0.08,
      maximumVerticalControlRatio: 0.3,
    }),
  }),
});

function centeredRowOffsets(count) {
  const center = (count - 1) / 2;
  return Array.from({ length: count }, (_, index) => index - center);
}

export function createRuntimeConfig(topics) {
  const leftCount = Math.ceil(topics.length / 2);
  const rightCount = topics.length - leftCount;
  const leftOffsets = centeredRowOffsets(leftCount);
  const rightOffsets = centeredRowOffsets(rightCount);
  const topicSlots = Object.fromEntries(topics.map((topic, index) => {
    const isLeft = index < leftCount;
    const rowIndex = isLeft ? index : index - leftCount;
    return [topic.id, Object.freeze({
      side: isLeft ? "left" : "right",
      row: rowIndex,
      rowOffset: isLeft ? leftOffsets[rowIndex] : rightOffsets[rowIndex],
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
