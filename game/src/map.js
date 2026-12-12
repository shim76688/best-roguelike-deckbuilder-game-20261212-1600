// The branching room map: nine flooded floors, then the Heart Bell chamber.

export const NODE_INFO = {
  fight:    { label: 'Fight',    sub: 'ENEMY',   icon: 'swords' },
  elite:    { label: 'Elite',    sub: 'RELIC',   icon: 'crown' },
  rest:     { label: 'Rest',     sub: 'HEAL / UPGRADE', icon: 'campfire' },
  shop:     { label: 'Shop',     sub: 'SPEND GOLD', icon: 'coin' },
  treasure: { label: 'Treasure', sub: 'RELIC + GOLD', icon: 'chest' },
  event:    { label: 'Mystery',  sub: 'EVENT',   icon: 'question' },
  boss:     { label: 'Heart Bell Titan', sub: 'BOSS - END THE RUN', icon: 'bell' },
};

const FLOORS = 9;

function typeForFloor(rng, floor) {
  if (floor === 0) return 'fight';
  if (floor === FLOORS - 1) return rng.weighted([
    { value: 'rest', weight: 5 }, { value: 'shop', weight: 2 }, { value: 'fight', weight: 2 },
  ]);
  return rng.weighted([
    { value: 'fight', weight: 46 },
    { value: 'elite', weight: floor >= 2 ? 13 : 0 },
    { value: 'rest', weight: 13 },
    { value: 'shop', weight: 10 },
    { value: 'event', weight: 12 },
    { value: 'treasure', weight: 6 },
  ]);
}

export function generateMap(rng) {
  const columns = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const count = floor === 0 ? 3 : rng.range(2, 4);
    const rows = [];
    for (let i = 0; i < count; i++) {
      rows.push({
        id: `f${floor}n${i}`, floor, row: i, rowsInColumn: count,
        type: typeForFloor(rng, floor), next: [], done: false,
      });
    }
    columns.push(rows);
  }
  // Guarantee one treasure chest mid-tower and a rest before the boss.
  const mid = columns[4][rng.range(0, columns[4].length - 1)];
  mid.type = 'treasure';
  if (!columns[FLOORS - 1].some((n) => n.type === 'rest')) columns[FLOORS - 1][0].type = 'rest';
  if (!columns.some((col) => col.some((n) => n.type === 'elite'))) columns[5][0].type = 'elite';
  if (!columns.some((col) => col.some((n) => n.type === 'shop'))) columns[3][0].type = 'shop';

  const boss = { id: 'boss', floor: FLOORS, row: 0, rowsInColumn: 1, type: 'boss', next: [], done: false };
  const all = [...columns, [boss]];

  // Wire each node to one or two near neighbours in the next column, then
  // repair any orphan so every room is reachable from the entrance.
  for (let floor = 0; floor < FLOORS; floor++) {
    const here = columns[floor];
    const there = all[floor + 1];
    for (const node of here) {
      const sorted = there.slice().sort((a, b) =>
        Math.abs(a.row / Math.max(1, a.rowsInColumn - 1) - node.row / Math.max(1, node.rowsInColumn - 1)) -
        Math.abs(b.row / Math.max(1, b.rowsInColumn - 1) - node.row / Math.max(1, node.rowsInColumn - 1)));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of there) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const donor = here[rng.range(0, here.length - 1)];
        donor.next.push(target.id);
      }
    }
  }
  return { columns: all, floors: FLOORS };
}

export function nodeById(map, id) {
  for (const col of map.columns) for (const node of col) if (node.id === id) return node;
  return null;
}

export function reachableIds(map, currentId) {
  if (!currentId) return map.columns[0].map((n) => n.id);
  const node = nodeById(map, currentId);
  return node ? node.next.slice() : [];
}

export function nodePosition(node, boardW, boardH) {
  const x = 86 + node.floor * ((boardW - 190) / 9);
  const span = boardH - 170;
  const y = node.rowsInColumn === 1
    ? boardH / 2 - 30
    : 92 + (node.row / (node.rowsInColumn - 1)) * span;
  return { x, y };
}
