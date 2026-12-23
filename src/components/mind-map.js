import { highlightPython } from "../utils/highlight-python.js?v=5";
import { decodeEscapedText } from "../utils/dom.js?v=5";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
}

function renderDetailText(value) {
  const lines = decodeEscapedText(value).split("\n");

  return lines.map((line, index) => {
    const separatorIndex = line.indexOf(":");
    const hasLabel = separatorIndex > 0;
    const content = hasLabel
      ? `<strong class="array-detail-label">${escapeHtml(line.slice(0, separatorIndex).trim())}:</strong> ${escapeHtml(line.slice(separatorIndex + 1).trim())}`
      : escapeHtml(line);

    return `<span class="array-detail-line">${content}</span>${index < lines.length - 1 ? "<br>" : ""}`;
  }).join("");
}

export function renderMindMap(container, curriculum) {
  container.innerHTML = curriculum.topics.map((topic) => `
    <div class="branch-widget ${topic.id}-widget" id="${escapeHtml(topic.id)}Widget" data-branch-id="${escapeHtml(topic.id)}">
      <button class="topic-node ${escapeHtml(topic.id)}-node" id="${escapeHtml(topic.id)}Node" type="button" aria-label="${escapeHtml(topic.title)} topic" aria-expanded="false">${escapeHtml(topic.title)}</button>
      <div class="arrays-detail-panel" id="${topic.id}Details" hidden>
        ${topic.details.map((detail) => `
          <div class="array-inline-item">
            <strong>${escapeHtml(detail.title)}</strong>
            <span>${renderDetailText(detail.text)}</span>
            ${detail.complexity ? `<span class="array-inline-meta">${escapeHtml(decodeEscapedText(detail.complexity))}</span>` : ""}
            ${detail.code ? `<code class="array-inline-code">${highlightPython(decodeEscapedText(detail.code))}</code>` : ""}
          </div>
        `).join("")}
      </div>
    </div>
  `).join("");
}
