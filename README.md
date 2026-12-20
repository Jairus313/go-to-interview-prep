# DSA Revision Map

Static, client-side mind map for revising data structures and algorithms.

## Purpose

This app provides a focused, interactive revision reference for technical interviews. It organizes DSA concepts into an expandable mind map, with concise explanations, complexity notes, pseudocode, full Python implementations, and visual connections between related topics.

It is intentionally a revision tool rather than a learning-management system: it does not include accounts, progress tracking, analytics, or learner history.

## Live app

[Open the DSA Revision Map on GitHub Pages](https://jairus313.github.io/go-to-interview-prep/)

## Project structure

```text
.
├── index.html                 # Static document shell and canvas layers
├── styles.css                 # Presentation styles and CSS design tokens
├── assets/
│   └── fonts/                  # Downloaded local Roboto font files
└── src/
    ├── app.js                 # Application composition and event wiring
    ├── config/
    │   └── app-config.js      # Layout, spacing, sizing, and connector config
    ├── connectors/
    │   └── connector-manager.js
    ├── components/
    │   └── operation-list.js
    ├── data/
    │   ├── curriculum.json    # Canonical curriculum schema and content
    │   └── curriculum-loader.js
    └── utils/
        ├── dom.js
        └── highlight-python.js
```

## Architecture notes

- Curriculum content is data-driven and kept separate from rendering logic. Add new topics and operations in `src/data/curriculum.json`.
- `src/data/curriculum.json` is the single curriculum source. The app fetches it at runtime, so content changes take effect on the next page reload without synchronizing another data file.
- Because Chrome blocks JSON fetches from `file://` pages, run the project through a local static server for development and use GitHub Pages for production previews.
- The JSON schema contains `root`, `topics`, `details`, and `operations`; inline details own their text and complexity, with optional Python code when useful, while operations contain only outward widget content.
- `src/config/app-config.js` is the source of truth for canvas minimum width, branch gaps, operation sizing, and connector behavior.
- `styles.css` consumes the same values through CSS custom properties so layout tuning is centralized rather than duplicated across components.
- `ConnectorManager` owns LeaderLine root connections, SVG operation fan paths, resize updates, and scroll updates.
- `operation-list.js` is reusable for any operation collection with the same content shape.
- Python code highlighting is local and dependency-free.
- The app remains static and GitHub Pages compatible.

## Local verification

Serve the project directory with any static server, then open the server URL, for example:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/`, expand Arrays, and select an operation. The canvas should preserve its fixed spacing, keep the root centered, update connectors on resize/scroll, and contain scrolling inside expanded widgets. Chrome blocks runtime JSON requests from direct `file://` pages, so a static server is required for local development.
