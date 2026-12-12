// Creatures of the flooded clocktower and the moves they telegraph.

export const ENEMY_DEFS = [
  { id: 'drowned-moth', name: 'Drowned Moth', hp: [24, 30], shape: 'moth', hue: 265, tier: 1,
    moves: [
      { kind: 'attack', dmg: 7, weight: 3, label: 'Wing Buffet' },
      { kind: 'hex', weak: 2, weight: 2, label: 'Dust Hex' },
      { kind: 'attack', dmg: 4, hits: 2, weight: 2, label: 'Flutter Sting' },
    ] },
  { id: 'rust-eel', name: 'Rust Eel', hp: [30, 38], shape: 'eel', hue: 160, tier: 1,
    moves: [
      { kind: 'attack', dmg: 9, weight: 3, label: 'Coil Bite' },
      { kind: 'block', amt: 9, weight: 2, label: 'Slime Coat' },
      { kind: 'attack', dmg: 6, weight: 2, label: 'Tail Lash' },
    ] },
  { id: 'candle-wisp', name: 'Candle Wisp', hp: [20, 26], shape: 'wisp', hue: 38, tier: 1,
    moves: [
      { kind: 'attack', dmg: 6, weight: 3, label: 'Flame Kiss' },
      { kind: 'buff', str: 2, weight: 2, label: 'Feed the Flame' },
      { kind: 'attack', dmg: 11, weight: 1, label: 'Flare Up' },
    ] },
  { id: 'gear-crab', name: 'Gear Crab', hp: [38, 46], shape: 'crab', hue: 200, tier: 1,
    moves: [
      { kind: 'attack', dmg: 8, weight: 3, label: 'Pincer Snap' },
      { kind: 'block', amt: 12, weight: 2, label: 'Shell Up' },
      { kind: 'attack', dmg: 13, weight: 1, label: 'Crush' },
    ] },
  { id: 'bell-ringer', name: 'Hollow Bell-Ringer', hp: [40, 48], shape: 'ringer', hue: 220, tier: 2,
    moves: [
      { kind: 'attack', dmg: 10, weight: 3, label: 'Rope Swing' },
      { kind: 'hex', vuln: 2, weight: 2, label: 'Funeral Toll' },
      { kind: 'attack', dmg: 6, hits: 2, weight: 2, label: 'Double Peal' },
    ] },
  { id: 'tide-serpent', name: 'Tide Serpent', hp: [44, 52], shape: 'serpent', hue: 185, tier: 2,
    moves: [
      { kind: 'attack', dmg: 12, weight: 3, label: 'Surge Bite' },
      { kind: 'block', amt: 10, str: 1, weight: 2, label: 'Shed and Coil' },
      { kind: 'attack', dmg: 8, hits: 2, weight: 2, label: 'Twin Currents' },
    ] },
  { id: 'soot-knight', name: 'Soot Knight', hp: [50, 58], shape: 'knight', hue: 275, tier: 2,
    moves: [
      { kind: 'attack', dmg: 13, weight: 3, label: 'Ashen Blade' },
      { kind: 'block', amt: 14, weight: 2, label: 'Tower Guard' },
      { kind: 'buff', str: 3, weight: 1, label: 'Kindle Rage' },
    ] },
  { id: 'lantern-thief', name: 'Lantern Thief', hp: [36, 44], shape: 'thief', hue: 320, tier: 2,
    moves: [
      { kind: 'attack', dmg: 8, hits: 2, weight: 3, label: 'Quick Knives' },
      { kind: 'hex', weak: 2, weight: 2, label: 'Snuff the Light' },
      { kind: 'attack', dmg: 15, weight: 2, label: 'Backstab' },
    ] },
  // --- elites ---
  { id: 'drowned-choir', name: 'The Drowned Choir', hp: [72, 80], shape: 'choir', hue: 245, tier: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 10, hits: 2, weight: 3, label: 'Harmony of Teeth' },
      { kind: 'hex', vuln: 2, weak: 1, weight: 2, label: 'Dirge' },
      { kind: 'block', amt: 16, str: 2, weight: 2, label: 'Swell' },
    ] },
  { id: 'furnace-golem', name: 'Furnace Golem', hp: [80, 88], shape: 'golem', hue: 18, tier: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 14, weight: 3, label: 'Slag Fist' },
      { kind: 'buff', str: 2, weight: 2, label: 'Stoke Core' },
      { kind: 'attack', dmg: 7, hits: 3, weight: 2, label: 'Ember Rain' },
    ] },
  { id: 'moth-queen', name: 'Moth Queen Vesper', hp: [68, 76], shape: 'moth', hue: 300, tier: 3, elite: true,
    moves: [
      { kind: 'attack', dmg: 7, hits: 3, weight: 3, label: 'Wingbeat Storm' },
      { kind: 'hex', weak: 2, vuln: 1, weight: 2, label: 'Velvet Curse' },
      { kind: 'block', amt: 14, weight: 2, label: 'Silk Shroud' },
    ] },
  // --- boss ---
  { id: 'heart-bell-titan', name: 'The Heart Bell Titan', hp: [155, 155], shape: 'titan', hue: 32, tier: 4, boss: true,
    moves: [
      { kind: 'attack', dmg: 15, weight: 3, label: 'Cataclysm Toll' },
      { kind: 'attack', dmg: 7, hits: 3, weight: 2, label: 'Triple Peal' },
      { kind: 'block', amt: 16, str: 2, weight: 2, label: 'Iron Resonance' },
      { kind: 'hex', vuln: 2, weak: 2, weight: 1, label: 'The Drowning Note' },
    ] },
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMY_DEFS.map((e) => [e.id, e]));

export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['heart-bell-titan', 'candle-wisp'];
  if (kind === 'elite') {
    const elites = ENEMY_DEFS.filter((e) => e.elite).map((e) => e.id);
    return [rng.pick(elites)];
  }
  const tier = floor <= 2 ? 1 : floor <= 5 ? (rng.chance(0.55) ? 1 : 2) : 2;
  const pool = ENEMY_DEFS.filter((e) => e.tier === tier && !e.elite && !e.boss).map((e) => e.id);
  const count = floor === 0 ? 1 : rng.weighted([
    { value: 1, weight: 2 }, { value: 2, weight: 5 }, { value: 3, weight: floor >= 5 ? 2 : 0 },
  ]);
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool));
  if (count === 3 && group.every((g) => g === group[0])) group[2] = rng.pick(pool);
  return group;
}

export function spawnEnemy(rng, id, floor) {
  const def = ENEMY_BY_ID[id];
  const scale = def.boss ? 1 : 1 + Math.max(0, floor - 2) * 0.05;
  const maxHp = Math.round(rng.range(def.hp[0], def.hp[1]) * scale);
  return {
    uid: `${id}-${Math.floor(rng.next() * 1e9)}`,
    id, name: def.name, shape: def.shape, hue: def.hue,
    elite: !!def.elite, boss: !!def.boss,
    hp: maxHp, maxHp, block: 0,
    status: { ember: 0, vuln: 0, weak: 0, str: 0 },
    intent: null, lastMoveKind: null, buffStreak: 0, phase2: false,
  };
}

export function chooseIntent(rng, enemy) {
  const def = ENEMY_BY_ID[enemy.id];
  let moves = def.moves;
  if (enemy.buffStreak >= 2) moves = moves.filter((m) => m.kind !== 'buff' && m.kind !== 'block');
  if (!moves.length) moves = def.moves;
  const move = rng.weighted(moves.map((m) => ({ value: m, weight: m.weight })));
  const floorBonus = enemy.boss && enemy.phase2 ? 3 : 0;
  enemy.intent = { ...move, dmg: move.dmg ? move.dmg + floorBonus : move.dmg };
  enemy.buffStreak = (move.kind === 'buff' || move.kind === 'block') ? enemy.buffStreak + 1 : 0;
  enemy.lastMoveKind = move.kind;
  return enemy.intent;
}

export function intentSummary(enemy) {
  const it = enemy.intent;
  if (!it) return { kind: 'none', text: '...' };
  if (it.kind === 'attack') {
    const per = Math.max(0, Math.floor((it.dmg + enemy.status.str) * (enemy.status.weak > 0 ? 0.75 : 1)));
    return { kind: 'attack', text: `ATTACK ${per}${it.hits > 1 ? ` x${it.hits}` : ''}`, label: it.label };
  }
  if (it.kind === 'block') return { kind: 'block', text: `BLOCK ${it.amt}${it.str ? ` +${it.str} STR` : ''}`, label: it.label };
  if (it.kind === 'buff') return { kind: 'buff', text: `BUFF +${it.str} STR`, label: it.label };
  const bits = [];
  if (it.weak) bits.push(`Weak ${it.weak}`);
  if (it.vuln) bits.push(`Vuln ${it.vuln}`);
  return { kind: 'hex', text: `HEX ${bits.join(' ')}`, label: it.label };
}
