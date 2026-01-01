// Serialize/Deserialize helpers for compact state IDs
// ID format: "px,py:bx1,by1|bx2,by2|..." with boxes sorted for determinism
export function serialize(player, boxes) {
  const sortedBoxes = [...boxes].sort((a, b) => (a.y - b.y) || (a.x - b.x));
  const bStr = sortedBoxes.map(b => `${b.x},${b.y}`).join('|');
  return `${player.x},${player.y}:${bStr}`;
}

export function deserialize(id) {
  const [pPart, bPart] = id.split(':');
  const [px, py] = pPart.split(',').map(Number);
  const boxes = bPart === "" ? [] : bPart.split('|').map(b => {
    const [bx, by] = b.split(',').map(Number);
    return { x: bx, y: by };
  });
  return { player: { x: px, y: py }, boxes };
}