# Sokoban State Topology Explorer

A small web app that parses an ASCII Sokoban map, generates the reachable state-space graph via BFS, and renders it in 3D. Clicking a node shows the corresponding board state in a side canvas.

This project has been refactored to separate concerns: styles are in a standalone CSS file and JavaScript is modularized into clear packages.

## Features

- ASCII map parsing (player, boxes, goals, walls)
- Deterministic state serialization and deserialization
- BFS state-space generation with duplicate detection and simple size limits
- 3D visualization using 3d-force-graph + Three.js
- Node color semantics: start (lime), win/goal reached (gold), intermediate (gray)
- Edge semantics: white for reversible pairs, gradient for one-way transitions
- Click any node to preview the board layout for that state

## Quick Start

Requirements:
- Python 3 (for a simple local static file server)
- A modern browser

Steps:
1. Open a terminal in the project root.
2. Start a local HTTP server:
   ```bash
   python3 -m http.server 8000
   ```
3. Open the app in your browser:
   - http://localhost:8000/SokobanExplorer.html
4. Paste or edit the default map, then click "Generate State Graph".
5. Click nodes in the 3D graph to preview the board state in the right panel.

## Usage

- Map Input: Provide a Sokoban map using ASCII characters.
- Generate: Click the button to parse the map, build the state-space graph, and render the 3D view.
- Inspect: Click on nodes to see the board state (player, boxes, goals, walls) in the canvas.
- Status: The status text shows the number of unique states found or any error encountered.

### ASCII Map Legend

- `#` wall
- `.` goal
- `P` player
- `B` box
- space ` ` floor/empty

Example:
```
####
# .#
#  #
# P#
# B#
#  #
####
```

## Project Structure

```
/ (project root)
├── SokobanExplorer.html            # Main HTML page
├── css/
│   └── styles.css                  # Extracted styles
└── js/
    ├── constants.js                # Character mappings and constants
    ├── state.js                    # Map parsing, static map state, win check
    ├── serializer.js               # State (player/boxes) serialization helpers
    ├── graph.js                    # BFS state-space generation
    ├── render.js                   # Canvas board rendering for a state
    ├── graphInit.js                # 3D graph initialization and camera fitting
    └── main.js                     # Entry point: wire UI + generate/initialize
```

## Architecture Overview

- HTML: Loads external libraries from CDN (Three.js, 3d-force-graph) and the app’s module entry `js/main.js`.
- CSS: Global layout using flex with a fixed-height top panel and a full-height graph section that fills the remaining viewport.
- JavaScript modules:
  - `constants.js`: Centralizes map and game constants.
  - `state.js`: Parses the input map into a static grid, captures player and initial boxes, and checks win conditions.
  - `serializer.js`: Converts runtime state (player position + box positions) to/from a string id deterministically.
  - `graph.js`: Performs BFS over states, generating nodes/edges and preventing revisiting identical states.
  - `render.js`: Draws a specific state onto the right-side canvas (walls, goals, boxes, player).
  - `graphInit.js`: Initializes `ForceGraph3D`, sets node/link styles, wires node click to board preview, and fits the camera to show the entire graph.
  - `main.js`: Reads user input, validates, triggers graph generation, updates status, and initializes the 3D view.

## Dependencies

- [Three.js] (via CDN)
- [3d-force-graph] (via CDN)

## Ideas

- Add box-on-goal states and highlight them differently
- Export/import graphs as JSON
- Add keyboard navigation to step through states
- Heuristics to prune deadlocks in BFS
- Optional bundler setup for local dev without CDNs

## License

MIT license