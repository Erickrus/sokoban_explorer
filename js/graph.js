import { serialize, deserialize } from './serializer.js';
import { isWin, staticMap } from './state.js';

// Build state-space graph using BFS
// - Nodes are unique (player + box) states identified by serialize()
// - Edges represent valid moves (with box pushes when allowed)
export function generateStateSpace(initialData) {
  const startId = serialize(initialData.player, initialData.boxes);

  let nodes = new Map();
  let edges = [];
  let queue = [startId];
  let visited = new Set([startId]); // prevent revisiting states

  // Mark start node; tag as win if already solved
  nodes.set(startId, {
    id: startId,
    type: isWin(initialData.boxes) ? 'win' : 'start'
  });

  // 4-neighborhood movement (up/down/left/right)
  const DIRS = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
  let limit = 5000; // safety cap against explosion
  let count = 0;

  while (queue.length > 0) {
    if (count++ > limit) {
      alert("Graph too large! Stopping at " + limit + " states.");
      break;
    }

    const currId = queue.shift();
    const { player, boxes } = deserialize(currId);

    for (let d of DIRS) {
      const nx = player.x + d.x;
      const ny = player.y + d.y;

      // Blocked by wall -> cannot move
      if (staticMap[ny]?.[nx] === 'WALL') continue;

      // Copy boxes for tentative move
      let nextBoxes = boxes.map(b => ({ ...b }));
      let moved = false;

      // If moving into a box, attempt to push it one step further
      const boxIdx = nextBoxes.findIndex(b => b.x === nx && b.y === ny);

      if (boxIdx !== -1) {
        const bx = nx + d.x;
        const by = ny + d.y;
        const isWall = staticMap[by]?.[bx] === 'WALL';
        const isBox = nextBoxes.some(b => b.x === bx && b.y === by);

        // Push succeeds only if target cell is not wall and not another box
        if (!isWall && !isBox) {
          nextBoxes[boxIdx].x = bx;
          nextBoxes[boxIdx].y = by;
          moved = true;
        }
      } else {
        // Move into empty/goal cell
        moved = true;
      }

      if (moved) {
        const nextPlayer = { x: nx, y: ny };
        const nextId = serialize(nextPlayer, nextBoxes);

        edges.push({ source: currId, target: nextId });

        if (!visited.has(nextId)) {
          visited.add(nextId);
          queue.push(nextId);
          const win = isWin(nextBoxes);
          nodes.set(nextId, { id: nextId, type: win ? 'win' : 'normal' });
        }
      }
    }
  }
  return { nodes: Array.from(nodes.values()), edges };
}