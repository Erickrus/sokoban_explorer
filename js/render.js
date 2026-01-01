import { deserialize } from './serializer.js';
import { staticMap, ROWS, COLS } from './state.js';

// Draw a given state (player + boxes) on the canvas based on staticMap
export function drawBoard(stateId) {
  const canvas = document.getElementById('boardCanvas');
  const ctx = canvas.getContext('2d');
  const { player, boxes } = deserialize(stateId);

  const size = Math.min(canvas.width / COLS, canvas.height / ROWS);
  const offX = (canvas.width - COLS * size) / 2;
  const offY = (canvas.height - ROWS * size) / 2;

  // Clear background
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw grid cells: wall, goal, or empty
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const px = offX + x * size;
      const py = offY + y * size;
      const cell = staticMap[y][x];

      if (cell === 'WALL') {
        ctx.fillStyle = '#666';
        ctx.fillRect(px, py, size, size);
        ctx.strokeStyle = '#333';
        ctx.strokeRect(px, py, size, size);
      } else if (cell === 'GOAL') {
        ctx.fillStyle = '#222';
        ctx.fillRect(px, py, size, size);
        ctx.fillStyle = '#400';
        ctx.beginPath();
        ctx.arc(px + size / 2, py + size / 2, size / 4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#222';
        ctx.fillRect(px, py, size, size);
      }
    }
  }

  // Draw boxes (use different fill if box sits on goal)
  boxes.forEach(b => {
    const px = offX + b.x * size;
    const py = offY + b.y * size;
    const onGoal = staticMap[b.y][b.x] === 'GOAL';
    ctx.fillStyle = onGoal ? '#ffcc00' : '#d2691e';
    const gap = size * 0.1;
    ctx.fillRect(px + gap, py + gap, size - gap * 2, size - gap * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px + gap, py + gap, size - gap * 2, size - gap * 2);
    ctx.beginPath();
    ctx.moveTo(px + gap, py + gap); ctx.lineTo(px + size - gap, py + size - gap);
    ctx.moveTo(px + size - gap, py + gap); ctx.lineTo(px + gap, py + size - gap);
    ctx.stroke();
  });

  // Draw player as a green circle
  const px = offX + player.x * size;
  const py = offY + player.y * size;
  ctx.fillStyle = '#0f0';
  ctx.beginPath();
  ctx.arc(px + size / 2, py + size / 2, size / 3, 0, Math.PI * 2);
  ctx.fill();
}