# DSA Interview Prep App — Agent Instructions

## 1. Purpose

Build and maintain an interactive DSA revision website for technical interview preparation.

The application serves as a quick reference for exploring, understanding, visualizing, and revising data structures and algorithms through an interactive mind map.

This is a revision reference, not a learning management system.

## 2. Product Scope

Include:

- Data structures and algorithms.
- Problem-solving patterns.
- Conceptual explanations.
- Pseudocode.
- Python implementations.
- Time and space complexity analysis.
- Interactive visualizations.
- Interview-oriented examples.
- Common mistakes and edge cases.

Exclude:

- Progress tracking and progress bars.
- Completion percentages.
- Mastery tracking.
- Solved-problem counters.
- Revision history and streaks.
- User accounts and authentication.
- Personal dashboards.
- Analytics and telemetry.
- System design and unrelated modules.

Do not introduce unrelated features unless explicitly requested.

## 3. Canonical Learning Resources

Use these primary curriculum references:

- DSA Roadmap:
  https://roadmap.sh/datastructures-and-algorithms

- Tech Interview Handbook:
  https://www.techinterviewhandbook.org/software-engineering-interview-guide/

Maintain a consistent curriculum based on these resources. Write original explanations, implementations, and examples.

Avoid introducing unrelated curricula.

## 4. Curriculum

### Fundamentals

- Big O notation
- Time complexity
- Space complexity
- Recursion

### Data Structures

- Arrays
- Strings
- Linked lists
- Stacks
- Queues
- Hash maps
- Hash sets
- Trees
- Binary search trees
- Heaps and priority queues
- Tries
- Graphs

### Algorithms

- Searching
- Sorting
- Tree traversal
- Graph traversal
- Backtracking
- Greedy algorithms
- Dynamic programming
- Divide and conquer

### Problem-Solving Patterns

- Two pointers
- Sliding window
- Fast and slow pointers
- Prefix sums
- Binary search
- Monotonic stack
- Breadth-first search
- Depth-first search
- Topological sorting
- Union find

Keep the curriculum modular and extensible.

## 5. Interactive Mind Map

The interactive mind map is the primary application interface.

### Node Hierarchy

- The central root topic is DSA and its visible label must read "Data Structures and Algorithms".
- The root branches into individual DSA topics.
- Topics branch into types, concepts, and operations.
- Operations expand detailed revision content in place.
- Support multiple levels of nested branches.
- Allow branches to expand and collapse independently.

Example:

DSA
├── Arrays
│ ├── Introduction
│ ├── Types
│ ├── Traversal
│ ├── Access
│ ├── Insertion
│ ├── Deletion
│ ├── Searching
│ └── Updating
└── Linked Lists
├── Introduction
├── Types
├── Traversal
├── Insertion
├── Deletion
├── Searching
└── Reversal

### Visual Design

- Use organic, curved connectors between nodes.
- Avoid rigid rectangular flowchart layouts.
- Use rounded, visually lightweight topic nodes.
- Maintain a clear visual hierarchy.
- Provide sufficient spacing between branches.
- Prevent overlapping nodes where practical.
- Use subtle expansion and collapse animations.
- Keep the canvas clean and distraction-free.
- Maintain a consistent visual design language.
- Use the downloaded local Roboto font; do not load fonts from a CDN.
- Use medium-to-extra-bold Roboto weights for visible labels and body text so content remains comfortable to read.
- Let the canvas grow when the viewport is too narrow to preserve widget spacing; use scrolling rather than pushing widgets into each other or clipping them.
- Reposition the map and its connectors when the viewport changes so content is not clipped at responsive widths.
- Keep the "Data Structures and Algorithms" root widget centered in the canvas at all viewport sizes.
- Distribute topic widgets in symmetric rows around the centered root: calculate row offsets around zero for each branch side instead of stacking every topic below the root. Keep the layout generic for odd and even topic counts.
- Expand the canvas to the minimum width required by the fixed operation, topic, and root spacing before allowing horizontal scrolling.
- Size the canvas in both dimensions from the rendered topic cards and active operation column; the canvas must contain every widget, connector endpoint and expanded operation before scrolling is offered.

### Central Root Widget Styling

- The central root widget must use a solid, darker light-blue background.
- Do not use gradients on the central root widget or other widgets unless explicitly requested.
- Use bold, dark text with strong contrast against the widget background.
- Keep the central root widget visually distinct from the dotted canvas without using excessive decoration.

### Established Canvas Design Rules

- Use a light blue-tinted canvas with a subtle dotted background.
- Keep the canvas title "DSA topics" at the top-left.
- Use solid fills for widgets; do not use gradients unless explicitly requested.
- Use three typography levels: center root text at 16px, branch topic text at 14px, and operation block text at 12px.
- Keep the center root text bold and dark.
- The Arrays branch widget should use a darker blue fill than its operation blocks.
- Arrays operation blocks should use a lighter medium-blue fill and remain readable with dark text.
- Keep operation blocks compact and arranged in a vertical column on the left side of the canvas.
- Keep operation blocks separated from each other, the Arrays widget, and their connectors.
- Maintain a fixed visual gap between the operation column and the Arrays widget across viewport sizes; grow or scroll the canvas instead of changing that gap.
- Keep the operation column visually separated from the Arrays card by a fixed approximately 90px gap.
- Keep the expanded Arrays card at a fixed 286px width on desktop; do not let intrinsic text width expand it into the operation column.
- Allow Arrays detail content to wrap within the card, and size the expanded card to its rendered content instead of imposing a fixed height. Use internal scrolling only when a future viewport or maximum-height constraint requires it.
- Preserve the operation-column-to-Arrays gap after expansion; operation widgets must never overlap the Arrays card.
- Keep the Arrays card and the root widget separated by a fixed approximately 90px gap on the main desktop layout.
- Keep the operation column, Arrays card, and root widget in stable absolute positions when Arrays expands or collapses.
- When Arrays expands, preserve its right edge so the card grows toward the operation column rather than moving toward the root widget.
- Keep the visible Arrays fill consistent between collapsed and expanded states; clicking Arrays must not introduce a different widget color.
- Center-align the "Arrays" label inside both the compact and expanded widget states.
- Remove unnecessary horizontal shell margins from the expanded Arrays card and keep its content width aligned with the card.
- Give expanded Arrays detail text a small, consistent left inset for readability while keeping the right edge flush with the card content area.
- Keep the expanded Arrays card vertically compact with only a small top inset.
- When Arrays is expanded, show Introduction and Types in the card. Show Python and Complexity inside each operation.
- Render those sections directly in the expanded Arrays widget; do not create a nested widget or second panel shell.
- Branch the remaining Arrays operations outward as separate operation blocks.
- Keep the vertical spacing between Arrays detail records consistent and controlled by the shared detail-panel styles.

### Canvas Interactions

Support:

- Dragging individual nodes.
- Expanding and collapsing branches.
- Panning across the canvas.
- Zooming in and out.
- Resetting the canvas view.
- Fitting visible nodes into the viewport.
- Selecting topics and operations.

Connectors must update dynamically when nodes are repositioned.

### Connector Rules

- Use LeaderLine for the root-to-topic connector and use responsive SVG Bézier paths for the shared operation fan when precise curve control is needed.
- Keep connectors thin and near-black.
- Use a single subtle curve from the root to Arrays.
- Connect Arrays to every visible operation block.
- Add a small arrowhead at each connector destination.
- Reposition connectors on resize and after branches expand or collapse.
- Reposition all connectors during canvas and window scrolling so they remain attached to widget edges.
- Connector paths must terminate at widget edges and must not overlap widget content.
- Give same-side root connectors distinct stable routes or socket gravity so they do not overlap unnecessarily; keep connector routing independent from widget placement and provide a non-LeaderLine fallback when needed.
- Keep the operation fan’s shared hub centered on the left edge of the Arrays card; do not draw a visible trunk outside the card.
- Use smooth, symmetric SVG Bézier curves from the shared Arrays-edge hub to the operation blocks, with arrowheads at the operation destinations.
- Preserve connector geometry while widgets remain fixed; allow the canvas to grow or scroll instead of shifting nodes to make room.

### Layout and connector invariants

- Generate topic rows from centered offsets around zero for each side; never assume the first topic belongs on the root's horizontal row or hardcode a topic count.
- Size canvas height from the largest centered row extent and any active operation column so top and bottom rows, connector endpoints and expanded content remain reachable.
- Size the initial canvas width from the rendered root and collapsed topic cards only; add the outward operation-column extent only while the operation layer is visibly populated with rendered widgets. Do not reserve operation space on the first view.
- When the active operation branch is asymmetric, size both canvas sides from the larger branch extent so the centered root never pushes the active operation column outside the canvas boundary.
- Route each root-to-topic connector monotonically from the root edge to the matching topic edge so same-side branches preserve row order and do not cross widgets. Provide an SVG fallback when LeaderLine is unavailable.
- When several LeaderLine branches leave the same root edge, use stable point anchors distributed across that edge; do not let every branch originate from one shared pixel or rely on gravity alone to create separation.
- When the product requests a single shared root hub, use one SVG Bézier hub at the root edge for the multi-topic fan and distribute the control points evenly to the ordered widget endpoints; do not combine multiple point anchors with that shared-hub mode.
- Use one shared hub and horizontal tangents for every branch in a root fan; let the ordered endpoint distance create the natural outer-row arcs without pinching the inner branches.
- Keep outer root branches continuously curved by using bounded, distance-aware vertical control points; never allow a long straight segment between the shared hub and an outer widget.

## 6. Floating Revision Widgets

Clicking a topic should open a floating revision widget within the canvas. Clicking an operation should expand that operation block in place.

Widgets must support:

- Free positioning through dragging.
- Independent internal scrolling.
- Opening and closing.
- Minimizing and expanding.
- Resizing where practical.
- Bringing selected widgets to the foreground.
- Opening multiple widgets simultaneously.

Use larger typography for floating revision widgets: 18px titles, 16px body text, 14px code, and 12px section labels.

Use a light blue fill for floating revision widgets so they remain visually distinct from the darker Arrays branch widget.

Widgets must not force navigation away from the mind map.

Use subtle curved connectors or visual indicators to associate widgets with their respective nodes.

- Operation details must expand directly inside the clicked operation block; do not create a separate floating popup or nested panel for an operation.
- Allow only one operation block to be expanded at a time; selecting another operation collapses the previously expanded block.
- Allow one open topic and one open operation at most. Switching topics must reset the previous operation, hidden content, aria-expanded states and fan paths. Reopening a topic starts with its operations collapsed.
- Keep the operation block's fill and text treatment consistent when it expands.
- Keep operation blocks at a fixed size; when expanded content exceeds the available area, scroll the operation details internally.
- Keep collapsed operation blocks compact and centered; expand the clicked block to the wider detail width in place while preserving its right edge.
- Center the collapsed operation label, then left-align the title, details, and code when the operation is expanded.
- Give operation blocks enough width for readable code, keep code on one line where possible, and use vertical scrolling for longer snippets instead of wrapping code.
- Keep the expanded Arrays widget content-sized so its bottom spacing follows the rendered detail text. Scroll its detail content internally only when the available height is constrained.
- Preserve the order of operation detail fields from `curriculum.json` when rendering the operation block. If `code` appears before `complexity` in the JSON, Python must appear before Complexity in the UI.
- Recalculate the operation fan connectors after an operation expands or collapses so arrows terminate at the updated operation edge.

Widget scrolling must not unintentionally pan or zoom the underlying canvas.

- Contain wheel scrolling inside Arrays and operation widgets so the canvas does not pan when the cursor is over widget content.

### Expansion Camera and Layout Reflow Rules

- Treat topic and operation expansion as layout reflow: rendered card height can change the canvas height, recenter topic slots, and move the selected widget after the click.
- Capture the activated topic or operation before mutating its expanded state, then run camera correction only after the connector/layout update has completed. Never measure the target before `positionTopics()` and `positionOperations()` have settled.
- After expansion, pan only the `.canvas-shell` scroll container to keep the activated widget visible. Do not write window/document scroll positions, call `scrollIntoView()`, or use a transform as a camera substitute.
- Prioritize the clicked/opened widget. Keep the associated topic card and nearby operation widgets visible only when they fit in the viewport; on narrow screens, preserve the selected widget and leave the remaining branch reachable through manual panning.
- Guard delayed camera corrections with the current topic, operation identity, expansion/ARIA state, layer membership and a generation token. A newer activation, topic switch, or explicit manual pan must invalidate older corrections.
- Font loading and resize settling may cause a second reflow. Allow one bounded, generation-guarded correction after `document.fonts.ready`, but never start an unbounded reveal loop or override newer user navigation.
- Keep connector refresh separate from camera correction: scrolling and resizing may reposition connectors, but must not start a new reveal or pull the user back to an old target.

## 7. Topic Content Structure

Each topic should include relevant sections from:

1. Definition
2. Intuition
3. Types
4. Operations
5. Use cases
6. Time complexity
7. Space complexity
8. Pseudocode
9. Python implementation
10. Step-by-step dry run
11. Edge cases
12. Common mistakes
13. Interview problem examples

Each operation should have an independently accessible explanation.

Prioritize quick revision and conceptual clarity. Avoid unnecessarily long explanations.

## 8. Code and Pseudocode

- Use Python 3 for implementations.
- Use language-independent pseudocode.
- Use readable variable and function names.
- Show the algorithm being taught explicitly. For Python dynamic arrays, use `append` and last-slot `pop()` for end operations or to grow/shrink by one slot. Show shifts explicitly instead of using `insert` or indexed `pop`.
- Include syntax highlighting.
- Highlight Python snippets locally with readable keyword, built-in, string, number, constant, and comment colors inspired by VS Code.
- Preserve indentation and formatting.
- Provide copy-to-clipboard functionality.
- Explain important implementation decisions.
- Handle relevant edge cases.
- Distinguish brute-force and optimized approaches.
- Explain time and space complexity accurately.
- Distinguish average, worst-case, and amortized complexity where applicable.

All implementations must be logically correct and suitable for technical interview preparation.

### Curriculum string formatting

- Keep `src/data/curriculum.json` values as valid JSON strings; do not use Python-style triple-quoted raw strings such as `"""..."""`.
- Use escaped whitespace sequences inside quoted values: `\n` for a newline, `\t` for a tab, and `\n\n` for a paragraph break.
- Keep escaped sequences on one physical JSON line so the file remains valid JSON.
- The curriculum loader parses these escapes, and the UI preserves them when rendering detail text, operation summaries, and Python code.
- Render decoded newline escapes as separate readable lines with consistent vertical spacing across topic details, summaries, complexity text and code. Do not collapse newline-separated labels into a crowded paragraph or add spacing by altering the canonical JSON content.

### Review checklist for each new data structure

- Name the representation and its invariants. For example, a linked list with a tail pointer must keep it in sync with the head when adding or removing the only node.
- State operation preconditions, return values, mutation behavior and failure cases. Distinguish a missing result from a valid stored value. Keep examples, code and visualizations consistent.
- Make snippets runnable with any required imports and shared definitions available to the reader. Define input sizes and account for lookup, traversal, copying, resizing and recursion where relevant. For example, distinguish unlinking a known node from finding its predecessor.
- Review and run the actual curriculum snippets against expected results. Cover empty and singleton structures, duplicates, missing values, boundaries and invalid inputs where applicable. Check invariants after sequences of operations, including failed mutations.
- Reuse the shared topic and operation renderers. Scope operation controls and connectors by topic so common names like Traversal can recur. Test switching between topics on wide and narrow screens: the previous branch should close without leaving stale details or arrows.
- Match existing section headings and bold inline labels (for example, `Singly Linked List: description`). Keep descriptions at body weight and curriculum values free of HTML.

## 9. Interactive Visualizations

Provide interactive visualizations where they improve conceptual understanding.

Examples:

- Array insertion and deletion.
- Linked list pointer manipulation.
- Linked list reversal.
- Stack push and pop.
- Queue enqueue and dequeue.
- Hash map collisions.
- Sorting algorithms.
- Binary search.
- Tree traversal.
- Graph traversal.
- Recursion call stacks.

Where appropriate, support:

- Next step.
- Previous step.
- Play and pause.
- Reset.
- Animation speed controls.
- Highlighting active elements.
- Displaying current variable values.
- Displaying intermediate states.
- Highlighting corresponding pseudocode lines.

Visualizations must accurately represent the underlying algorithm.

## 10. Initial Implementation

Start with two primary branches.

### Arrays

- Introduction
- Types
- Traversal
- Access
- Find Min / Max
- Insertion
  - At beginning
  - At end
  - At index
- Deletion
  - At beginning
  - At end
  - At index
- Searching
- Updating
- Reverse in place
- Complexity analysis within each operation

### Linked List

- Use the visible title "Linked List" and ID `linked-list`. Show only Introduction (nodes, noncontiguous storage and references) and Types (Singly, Doubly, Circular) in the main card.
- Keep all 14 operations in order: Traversal, Length, Searching, Access by Index, Insert · Head, Insert · End, Insert · Index, Delete · Head, Delete · End, Delete · Index, Delete · Value, Update · Index, Reverse in Place, Is Empty.
- Each operation has a short summary, one standalone Python block, then time and auxiliary space on separate lines. Include Node and LinkedList constructors plus just the relevant method. No prints, sample calls or test fixtures in the widget.
- Use an acyclic singly linked list with head only. No tail or cached length: length and end insertion/deletion take O(n) worst-case time. Traversal yields values. Searching returns a boolean; deletion by value removes only the first match and returns whether it succeeded.
- Use zero-based indices. Only insertion accepts n. Raise IndexError for invalid indices or deleting the head/end of an empty list. Check that failures preserve links, updates preserve identities, and reversal reuses every node and leaves the old head pointing to None.

### Multi-topic layout and acceptance checks

- Keep Arrays left and Linked List right of the centered root. Configure branch sides and spacing once in the layout config. Pin the root-facing edges of topic cards and topic-facing edges of operations; expand outward with approximately 90px gaps. Reserve a distinct position for each additional topic.
- Center the initial scroll position on the root when the canvas exceeds the viewport. Reserve vertical space for the tallest operation column, including one expanded row, gaps and title clearance. Grow the scrollable canvas so the first and last rows remain reachable. Recalculate this bound after topic or operation expansion, collapse, resize and font/layout settling; never allow widgets or fan paths to extend beyond the canvas boundary.
- Keep one root connector per topic. Mirror the active fan from the outward card midpoint to the nearest operation edges. Layout and the SVG fan must still work if LeaderLine fails to load.
- Validate unique topic IDs and globally unique operation IDs before rendering. Prefix new operation IDs with the topic ID; preserve existing Arrays IDs. Reuse the shared operation layer and scope events to the active topic.
- Check desktop and short mobile layouts (e.g. 390 × 480) after rendering settles. Switch Arrays → Linked List → Arrays with an operation open, verify keyboard activation and internal scrolling, and check arrow endpoints after resize and scroll. Expect two root lines with LeaderLine loaded and 0/12/14 fan paths for closed/Arrays/Linked List.
- Record only checks actually run. Distinguish snippet tests from browser tests, and local root hosting from repository-subpath verification.

Establish reusable components and content structures before expanding the curriculum.

## 11. Application Architecture

Build a static, client-side web application.

Requirements:

- Modular architecture.
- Reusable UI components.
- Reusable visualization components.
- Separation of curriculum content from UI logic.
- Data-driven mind-map generation.
- Consistent content schemas.
- Minimal unnecessary dependencies.
- Responsive layouts.
- Accessible interactive controls.
- Maintainable and extensible code.

Adding a new topic should primarily require adding curriculum content rather than rewriting the application architecture.

Do not assume a specific frontend framework. Inspect the existing repository before making technology or architecture decisions.

### Established frontend structure

- Keep the static entry point in `index.html`; load the modular application from `src/app.js`.
- Keep reusable code organized by responsibility under `src/`: `components/`, `config/`, `connectors/`, `data/`, and `utils/`.
- Keep curriculum data in `src/data/`; do not embed large content collections inside event-handling or connector code.
- Keep `src/data/curriculum.json` as the canonical schema-driven source for root, topics, branch details, and outward operations.
- Keep topic-wide concepts such as Introduction and Types in topic details. Put operation-specific complexity in the operation’s `complexity` field, not a separate branch.
- Validate curriculum JSON before rendering; adding a topic or operation should require data changes rather than UI rewrites.
- Keep `src/data/curriculum.json` as the only curriculum source. Do not add fallback, bundled, or second hand-maintained curriculum data.
- Keep layout, spacing, node dimensions, and connector behavior in `src/config/app-config.js`.
- Keep DOM lookup helpers, syntax highlighting, and other framework-independent helpers in `src/utils/`.
- Keep connector creation, positioning, refresh, resize, and scroll behavior in `src/connectors/connector-manager.js`.
- Keep reusable rendering units in `src/components/` and pass data/configuration into them instead of duplicating markup logic.
- Keep downloaded fonts and other static assets under `assets/`; do not add CDN font dependencies.
- When an external CDN script is required, include a verified Subresource Integrity hash and `crossorigin="anonymous"` on the script element.
- Use CSS custom properties in `styles.css` for values supplied by the centralized layout configuration.
- Do not reintroduce a root-level monolithic `app.js` or duplicate the same logic across modules.
- Preserve the current interaction contract during refactors: Arrays expands in place, operations expand in place, only one operation is open at a time, and connectors remain attached after resize or scroll.
- When changing a module loaded with a query-string cache key, bump that module's version in its import/reference so the browser cannot keep running stale layout or connector code.
- Run the app through a local static server during development; direct `file://` loading cannot fetch the canonical JSON in Chrome.

## 12. State Management

Maintain only temporary UI state required for application interactions.

Examples:

- Expanded and collapsed nodes.
- Selected topics.
- Open revision widgets.
- Widget positions.
- Canvas zoom and pan.
- Visualization playback state.

Do not persist learner activity.

Do not introduce cookies, local storage, databases, or external services for tracking users.

The application must remain usable without accounts or persistent storage.

## 13. GitHub Pages Deployment

The application must be compatible with GitHub Pages.

Requirements:

- Generate a static production build.
- Do not require a backend server.
- Do not require a database.
- Do not require server-side rendering.
- Configure asset paths for repository-based deployment.
- Ensure all navigation works on static hosting.
- Use hash-based routing if client-side routing is necessary.
- Configure GitHub Actions for automated deployment where appropriate.
- Verify the production build before deployment.

The application should function without paid external services or private API credentials.

## 14. Privacy and Security

The repository is intended to be public.

Do not include:

- Personal information.
- Developer or learner profiles.
- Employment information.
- Personal learning history.
- Private notes.
- Credentials or API keys.
- Authentication tokens.
- Hardcoded user-specific data.

Do not collect or transmit user activity.

Keep all repository documentation strictly focused on the application and its implementation.

## 15. Engineering Guidelines

- Inspect existing code before making changes.
- Preserve established project conventions.
- Prefer simple solutions over unnecessary abstractions.
- Avoid duplicated logic.
- Keep components focused and reusable.
- Separate content, presentation, and interaction logic.
- Validate algorithm implementations.
- Handle relevant edge cases.
- Test canvas and widget interactions.
- Verify responsive behavior.
- Ensure the production build succeeds.
- Avoid unrelated refactoring.
- Document significant architectural decisions.

### README scope

- Keep `README.md` limited to the repository description, public app link, and concise local run instructions.
- Do not add agent instructions, workflow rules, task requirements, internal context, validation checklists, implementation notes, or private/user-specific information to `README.md`.
- Put agent behavior and workflow rules in `AGENTS.md` or the relevant files under `.codex/agents/`.
- Put task-specific requirements and handoff context in the assigned temporary task workspace, never in `README.md`.
- Update `README.md` only when the public description, app link, or local run instructions change.

## 16. Validation Profiles

Use the smallest validation profile that matches the requested change. Do not run full UI validation for a curriculum-only data addition.

### Data-only changes

Use this profile when the change is limited to `src/data/curriculum.json` or another canonical content file and does not modify renderers, layout, connectors, interaction logic, styles or hosting configuration.

- Validate JSON parsing, schema shape, required fields, topic and operation IDs, ordering, field ordering and content restrictions.
- Validate the changed snippets independently when an available interpreter can run them. Cover the data structure’s requested contracts, edge cases and complexity strings.
- Confirm existing curriculum entries are unchanged and the new content uses the shared schema/renderers.
- Do not run browser, screenshot, connector, responsive-layout, static-hosting, or full application interaction checks for a data-only change unless the data change exposes a specific schema/rendering risk.
- Do not repeatedly attempt unavailable interpreters, browsers, servers or build tools. Make one bounded attempt when relevant, record the environment limitation, and continue with available static/data checks.
- Report UI and browser validation as not run; the user will perform the application-level testing round.

### UI or application changes

Use this profile when changing JavaScript behavior, components, CSS, layout, connectors, hosting, accessibility or interaction contracts.

- Run the relevant browser, responsive, connector, scroll, keyboard and static-hosting checks in addition to data checks.
- Verify only the affected interaction surface and required regression paths; do not expand into unrelated UI testing.
- Use the shared visible browser only. If it is unavailable, make one bounded attempt, record the reason, and do not enter a retry loop.

### Phase timeouts and recovery

- Use bounded phase windows. Default maximums are: planner 2 minutes for data-only work / 5 minutes for UI work; developer 5 minutes for data-only work / 10 minutes for UI work; reviewer 5 minutes for data-only work / 10 minutes for UI work. The orchestrator may extend a window once when the agent is making visible progress, but must not wait indefinitely.
- When a phase exceeds its window, send one stop/status request. If the agent does not finish within 30 seconds, preserve the task workspace, inspect the files it changed, and close the stalled agent. Do not keep polling the same running agent.
- Resume an interrupted agent only when its existing changes are coherent and no other agent is modifying the same files. The resume prompt must include the current task path, latest review findings, current changed-file list, and the exact remaining checks.
- After one resumed window, close the agent if it still stalls. Continue with a fresh agent only when the handoff files and current source state are sufficient; otherwise report the task as blocked. Never hide a timeout or claim checks that did not run.

### Shared workspace protocol

- `.codex/workspace/user/` is permanently user-owned context, not an agent task workspace. Agents and the orchestrator must not inspect, edit, summarize, reprioritize, copy from, create handoffs in, or otherwise manage any file beneath it unless the user explicitly requests that exact action in the current request.
- All agents share the current workspace unless the orchestrator explicitly creates and integrates an isolated worktree. Do not allow concurrent source edits.
- The planner is read-only. The developer is the only agent allowed to modify application source during implementation or correction. The reviewer is read-only for application source and may modify only its handoff report and explicitly requested permanent documentation after validation passes.
- Before every phase and every resumed turn, agents must re-read the current `AGENTS.md`, the task `requirements.md`, the task `plan.md`, the latest `implementation.md`/`review.md` when present, and the actual files in the working tree. Do not rely on stale forked conversation context.
- The orchestrator must pass the exact task workspace path and current phase status to each agent, verify the previous phase has finished, and inspect the working-tree diff before starting the next phase.
- If an agent is interrupted, preserve its edits, record the changed files, and give the next agent those files and handoff results explicitly. Never reset, overwrite or discard another agent's changes to recover from a timeout.

## 17. Agent Behavior

- Keep all changes within the application scope.
- Prioritize revision usability and technical accuracy.
- Never launch, install, configure, or authorize headless Chrome or any headless browser from code, tests, scripts, or agent tooling. Use the shared visible browser or static, non-browser verification instead.
- Do not introduce features without a clear purpose.
- Do not invent algorithm behavior or complexity claims.
- Preserve existing functionality when extending the application.
- Identify implementation assumptions and limitations.
- Report verification results accurately.
- Ask for clarification when requirements materially conflict.

## 18. Core Product Philosophy

Open the website.
Explore the mind map.
Select a topic.
Revise the concept.
Inspect the implementation.
Visualize the algorithm.

Keep the experience simple, interactive, fast, and distraction-free.

## Multi-Agent Development Orchestration

### 1. Agent Roles

Use the custom agents defined in `.codex/agents/`.

- `planner`: Requirement analysis and architecture planning.
- `developer`: Implementation, testing and defect resolution.
- `reviewer`: Independent validation and documentation.
- Primary Codex agent: Workflow orchestration and coordination.

Use the models and reasoning configurations defined in each agent's TOML file.

Do not silently substitute unavailable models or custom agents. Report configuration or availability issues to the user.

### 2. Workflow Execution

For feature implementations, substantial content updates, bug fixes and architectural changes, execute the following sequential workflow:

Planning → Implementation → Validation → Correction, if needed → Documentation → Cleanup → Final Summary.

Explicitly spawn the configured custom agents for their respective responsibilities.

Do not execute dependent phases concurrently.

Minor changes such as typo corrections may be handled directly by the primary agent.

### 3. Workspace Initialization

Before spawning any agents:

1. Generate a unique task identifier.
2. Create a temporary workspace at `.codex/workspace/<task-id>/`.
3. Save the complete user requirements in `requirements.md`.
4. Include relevant constraints, scope and acceptance criteria.
5. Preserve the original requirements throughout the workflow.
6. Pass the exact task workspace path to every participating agent.

`.codex/workspace/pending.md` is the user's personal task-tracking file. It is not an agent handoff artifact. Agents must not inspect, edit, reprioritize, complete, or otherwise manage `pending.md` unless the user explicitly asks them to use or modify it in the current request. Do not copy its items into `requirements.md`, `plan.md`, or application documentation without explicit user direction.

`.codex/workspace/user/` is the user's private context folder. It is not part of the agent workflow and must be excluded from task discovery, context loading, handoffs, validation, and cleanup unless the user explicitly asks an agent to work on a specific file there.

The task workspace contains:

- `requirements.md`
- `plan.md`
- `implementation.md`
- `review.md`

These are temporary agent handoff artifacts and must not become permanent application documentation.

### 4. Planning Phase

1. Spawn the `planner` agent.
2. Provide the task workspace path.
3. Instruct it to read `requirements.md` and inspect the repository.
4. Instruct it to create `plan.md`.
5. Wait for planning to complete.
6. Verify that the implementation plan is complete.
7. Resolve material ambiguities before proceeding.

Do not modify application source code during planning.

### 5. Implementation Phase

1. Spawn the `developer` agent.
2. Provide the task workspace path.
3. Instruct it to read `requirements.md` and `plan.md`.
4. Implement the approved plan.
5. Execute relevant tests, linting and build checks.
6. Write implementation results to `implementation.md`.
7. Wait for implementation to complete.

Do not proceed to validation while the developer is modifying source files.

### 6. Validation Phase

1. Spawn the `reviewer` agent.
2. Provide the task workspace path.
3. Instruct it to read all existing handoff files.
4. Independently inspect the actual source code changes.
5. Validate requirements and acceptance criteria.
6. Run appropriate verification checks.
7. Write findings to `review.md`.
8. Return a validation status of PASSED or FAILED.

### 7. Correction Cycle

If validation returns FAILED:

1. Send the developer agent the review findings.
2. Instruct the developer to read `review.md`.
3. Correct the reported defects.
4. Rerun relevant tests.
5. Update `implementation.md`.
6. Return the implementation to the reviewer for independent validation.
7. Update `review.md`.

Allow a maximum of three correction cycles.

If validation still fails after three cycles:

- Stop further implementation.
- Collect and summarize all unresolved defects.
- Report the task as FAILED.
- Do not claim successful implementation.
- Proceed to terminal cleanup after gathering all information necessary for the final report.

### 8. Documentation Phase

If validation returns PASSED:

1. Instruct the reviewer to update relevant permanent documentation.
2. Update README.md only when necessary.
3. Document significant implementation decisions.
4. Preserve existing documentation conventions.
5. Record documentation updates in `review.md`.
6. Verify documentation matches the implemented behavior.

Do not create permanent copies of temporary handoff files.

### 9. Mandatory Workspace Cleanup

The primary orchestrator is solely responsible for workspace cleanup.

For every normally completed task, regardless of whether the final result is PASSED, FAILED or BLOCKED:

1. Wait for all participating agents to finish.
2. Collect implementation results, validation findings, documentation changes and unresolved issues.
3. Prepare the final task summary before deleting handoff artifacts.
4. Verify the exact task workspace path belongs to `.codex/workspace/`.
5. Delete only the current task's temporary workspace directory and its contents.
6. Verify that the current task workspace no longer exists. Never delete or inspect `.codex/workspace/user/` as part of cleanup.
7. Report the cleanup result in the final summary.

If no other tasks are active, `.codex/workspace/` must contain no agent task files or directories after cleanup; `.codex/workspace/user/` is an explicit permanent exception.

Never delete:

- `.codex/config.toml`
- `.codex/agents/`
- `AGENTS.md`
- Application source code.
- Permanent documentation.
- Existing user files.
- Another active task's workspace.

Do not use a broad deletion command that could affect unrelated files or active tasks.

If execution is unexpectedly interrupted, preserve the incomplete workspace for recovery. On a subsequent run, resume the incomplete task or clean up its workspace after confirming that the task is no longer active and its artifacts are no longer needed.

No temporary workspace files should be committed to Git.

### 10. Final Summary

After cleanup, provide a concise report containing:

- Task status.
- Features implemented.
- Files created or modified.
- Tests executed.
- Test and build results.
- Validation status.
- Documentation updates.
- Unresolved issues or limitations.
- Workspace cleanup status.

### 11. General Constraints

- Preserve existing application requirements.
- Avoid unrelated changes.
- Reuse existing code and components.
- Do not allow concurrent modifications to the same source files.
- Do not commit, push or deploy unless explicitly requested.
- Do not report unverified results as successful.
- Follow existing repository security and coding conventions.
- Complete mandatory cleanup before returning the final task response.
