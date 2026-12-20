import { highlightPython } from "../utils/highlight-python.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
}

export function renderMindMap(container, curriculum) {
  container.innerHTML = curriculum.topics.map((topic) => `
    <div class="branch-widget ${topic.id}-widget" id="${escapeHtml(topic.id)}Widget" data-branch-id="${escapeHtml(topic.id)}">
      <button class="topic-node ${escapeHtml(topic.id)}-node" id="${escapeHtml(topic.id)}Node" type="button" aria-label="${escapeHtml(topic.title)} topic" aria-expanded="false">${escapeHtml(topic.title)}</button>
      <div class="arrays-detail-panel" id="${topic.id}Details" hidden>
        ${topic.details.map((detail) => `
          <div class="array-inline-item">
            <strong>${escapeHtml(detail.title)}</strong>
            <span>${escapeHtml(detail.text)}</span>
            ${detail.complexity ? `<span class="array-inline-meta">${escapeHtml(detail.complexity)}</span>` : ""}
            ${detail.code ? `<code class="array-inline-code">${highlightPython(detail.code)}</code>` : ""}
          </div>
        `).join("")}
      </div>
    </div>
  `).join("");
}
