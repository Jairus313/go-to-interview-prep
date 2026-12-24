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
- Topic placement follows the order of `topics` in `src/data/curriculum.json`. For `n` topics, the first `ceil(n/2)` go on the left and the rest go on the right. Each side gets evenly spaced slots starting at 0 in JSON order.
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

Open `http://localhost:8000/` on desktop and at a narrow viewport such as 390 × 480. Check the following:

- Check the six topics around the root: Arrays, Linked List, and Doubly Linked List on the left and Stack, Queue, and Deque on the right (slots 0, 1, and 2 on each side). With LeaderLine loaded, expect six root connectors. With all topics closed, expect no operation arrows.
- Expand Arrays, open an operation, then switch to Stack. The Arrays details and arrows should close. Stack should show only Introduction and Types, with five operations branching to the right: Push, Pop, Peek, Is Empty, and Size.
- Open Push, then activate Pop with Enter or Space. Only Pop should remain expanded. Scroll through its Python code and complexity without moving the canvas.
- Switch to Queue. Check that only Introduction and Types appear in the card and six arrows lead right to Enqueue, Dequeue, Peek · Front, Peek · Rear, Is Empty, and Size, in that order.
- Open each Queue operation. Check for a standalone `Queue` class using `collections.deque`, followed by O(1) time and O(1) auxiliary space. Enqueue adds at the rear; Dequeue removes from the front. Both peeks leave the queue unchanged. Dequeue and both peeks raise `IndexError` on an empty queue. Is Empty returns a boolean and Size returns the count.
- With Queue’s Size open, switch to Stack and back to Queue. Neither topic should retain an expanded operation or the other topic’s arrows.
- Open Queue’s Size again, then switch to Deque. Check that only Introduction and Types appear in the card, covering unrestricted, input-restricted, and output-restricted deques. Eight arrows should lead right to Append · Front, Append · Rear, Pop · Front, Pop · Rear, Peek · Front, Peek · Rear, Is Empty, and Size, in that order.
- Open each Deque operation. Expect a summary, a standalone `Deque` class using `collections.deque`, then O(1) time and O(1) auxiliary space. Front is left and rear is right. Appends return `None`, pops remove and return the endpoint, and peeks return it unchanged. Pops and peeks raise `IndexError` when empty. Is Empty returns a boolean and Size returns the count.
- At 390 × 480, expand the first and last Deque rows with Enter or Space. Check that each selected row stays reachable, its left edge stays pinned, and scrolling its details does not pan the canvas. Pan manually and check for snap-back. Switch from Deque’s Size to Queue and back; each switch should replace the arrows and start with all rows collapsed.
- Switch to Linked List, then Doubly Linked List, then back to Stack. Each topic should open with its operations collapsed. Resize and scroll to check that the root stays centered in the canvas, widgets remain separated, and arrows stay attached.
