import { CHARS } from './constants.js';

// Key module: parse Sokoban ASCII map into a static grid and track dimensions used across modules
export let staticMap = [];
export let ROWS = 0;
export let COLS = 0;

// Parse the ASCII map to build staticMap and locate player/boxes
// - Classifies each cell as WALL, GOAL, or EMPTY based on characters
// - Records player position and all box positions
export function parseMap(text) {
  const lines = text.split('\n').filter(l => l.trim().length > 0);
  ROWS = lines.length;
  COLS = Math.max(...lines.map(l => l.length));

  staticMap = [];
  let player = null;
  let boxes = [];

  for (let y = 0; y < ROWS; y++) {
    let row = [];
    for (let x = 0; x < COLS; x++) {
      const char = (lines[y][x] || ' ');

      // Cell classification: walls vs goals vs empty floor
      if (char === CHARS.WALL) {
        row.push('WALL');
      } else if ([CHARS.GOAL, CHARS.BOX_ON_GOAL, CHARS.PLAYER_ON_GOAL].includes(char)) {
        row.push('GOAL');
      } else {
        row.push('EMPTY');
      }

      // Track player position (may appear as P/@/+)
      if ([CHARS.PLAYER, CHARS.PLAYER_ALT, CHARS.PLAYER_ON_GOAL].includes(char)) {
        player = { x, y };
      }
      // Track box positions (may appear as B/$/*)
      if ([CHARS.BOX, CHARS.BOX_ALT, CHARS.BOX_ON_GOAL].includes(char)) {
        boxes.push({ x, y });
      }
    }
    staticMap.push(row);
  }
  return { player, boxes };
}

// Win condition: every box is sitting on a goal cell
export function isWin(boxes) {
  return boxes.every(b => staticMap[b.y][b.x] === 'GOAL');
}