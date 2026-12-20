# DSA Revision Map

Static, client-side mind map for revising data structures and algorithms.

## Project structure

```text
.
├── index.html                 # Static document shell and canvas layers
├── styles.css                 # Presentation styles and CSS design tokens
├── assets/
│   └── fonts/                 # Downloaded local Roboto font files
└── src/
    ├── app.js                 # Application composition and event wiring
    ├── config/
    │   └── app-config.js      # Layout, spacing, sizing, and connector config
    ├── connectors/
    │   └── connector-manager.js
    ├── components/
    │   └── operation-list.js
    ├── data/
    │   └── arrays-content.js  # Curriculum content for the Arrays branch
    └── utils/
        ├── dom.js
        └── highlight-python.js
```

## Architecture notes

- Curriculum content is data-driven and kept separate from rendering logic.
- `src/config/app-config.js` is the source of truth for canvas minimum width, branch gaps, operation sizing, and connector behavior.
- `styles.css` consumes the same values through CSS custom properties so layout tuning is centralized rather than duplicated across components.
- `ConnectorManager` owns LeaderLine root connections, SVG operation fan paths, resize updates, and scroll updates.
- `operation-list.js` is reusable for any operation collection with the same content shape.
- Python code highlighting is local and dependency-free.
- The app remains static and GitHub Pages compatible.

## Local verification

Open `index.html` in a browser, expand Arrays, and select an operation. The canvas should preserve its fixed spacing, keep the root centered, update connectors on resize/scroll, and contain scrolling inside expanded widgets.
