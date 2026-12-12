// The card catalogue and relic shelf for Lanternfall.
// Card fields are read by combat.js; `up` holds the upgraded values a rest site grants.

export const CARD_DEFS = [
  // --- starter deck ---
  { id: 'spark-strike', name: 'Spark Strike', cost: 1, type: 'attack', rarity: 'starter',
    target: 'enemy', art: 'flame', hue: 24, dmg: 8, up: { dmg: 11 } },
  { id: 'lantern-guard', name: 'Lantern Guard', cost: 1, type: 'skill', rarity: 'starter',
    target: 'self', art: 'lantern', hue: 42, block: 6, up: { block: 9 } },
  { id: 'wick-lash', name: 'Wick Lash', cost: 1, type: 'attack', rarity: 'starter',
    target: 'enemy', art: 'lash', hue: 16, dmg: 6, ember: 3, up: { dmg: 8, ember: 4 } },
  { id: 'steady-flame', name: 'Steady Flame', cost: 1, type: 'skill', rarity: 'starter',
    target: 'self', art: 'flame', hue: 36, block: 4, draw: 1, up: { block: 7 } },

  // --- common ---
  { id: 'cinder-jab', name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common',
    target: 'enemy', art: 'ember', hue: 12, dmg: 4, up: { dmg: 7 } },
  { id: 'tide-shield', name: 'Tide Shield', cost: 1, type: 'skill', rarity: 'common',
    target: 'self', art: 'wave', hue: 205, block: 9, up: { block: 13 } },
  { id: 'oil-splash', name: 'Oil Splash', cost: 1, type: 'skill', rarity: 'common',
    target: 'enemy', art: 'drop', hue: 90, ember: 5, up: { ember: 8 } },
  { id: 'glass-shard', name: 'Glass Shard', cost: 1, type: 'attack', rarity: 'common',
    target: 'enemy', art: 'shard', hue: 190, dmg: 6, vuln: 2, up: { dmg: 9 } },
  { id: 'smoke-veil', name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common',
    target: 'all', art: 'smoke', hue: 260, weak: 2, up: { weak: 3 } },
  { id: 'double-flare', name: 'Double Flare', cost: 1, type: 'attack', rarity: 'common',
    target: 'enemy', art: 'flame', hue: 28, dmg: 5, hits: 2, up: { dmg: 7 } },
  { id: 'kindling', name: 'Kindling', cost: 0, type: 'skill', rarity: 'common',
    target: 'self', art: 'ember', hue: 32, energy: 1, exhaustSelf: true, up: { energy: 2 } },
  { id: 'bell-toll', name: 'Bell Toll', cost: 1, type: 'attack', rarity: 'common',
    target: 'enemy', art: 'bell', hue: 46, dmgPerBlock: 1, up: { dmgPerBlock: 2 } },
  { id: 'sweeping-arc', name: 'Sweeping Arc', cost: 1, type: 'attack', rarity: 'common',
    target: 'all', art: 'arc', hue: 20, dmg: 7, up: { dmg: 10 } },
  { id: 'warmth', name: 'Shared Warmth', cost: 1, type: 'skill', rarity: 'common',
    target: 'self', art: 'heart', hue: 340, block: 5, heal: 3, exhaustSelf: true, up: { block: 8, heal: 5 } },
  { id: 'quick-study', name: 'Quick Study', cost: 0, type: 'skill', rarity: 'common',
    target: 'self', art: 'book', hue: 150, draw: 2, exhaustSelf: true, up: { draw: 3 } },

  // --- uncommon ---
  { id: 'pyre-blast', name: 'Pyre Blast', cost: 2, type: 'attack', rarity: 'uncommon',
    target: 'enemy', art: 'flame', hue: 8, dmg: 16, ember: 3, up: { dmg: 22 } },
  { id: 'fan-the-flames', name: 'Fan the Flames', cost: 1, type: 'skill', rarity: 'uncommon',
    target: 'enemy', art: 'fan', hue: 30, doubleEmber: true, draw: 1, up: { draw: 2 } },
  { id: 'iron-lantern', name: 'Iron Lantern', cost: 2, type: 'skill', rarity: 'uncommon',
    target: 'self', art: 'lantern', hue: 210, block: 15, up: { block: 21 } },
  { id: 'gear-teeth', name: 'Gear Teeth', cost: 2, type: 'attack', rarity: 'uncommon',
    target: 'enemy', art: 'gear', hue: 200, dmg: 5, hits: 3, up: { dmg: 7 } },
  { id: 'second-wind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon',
    target: 'self', art: 'wind', hue: 170, energy: 1, draw: 2, up: { draw: 3 } },
  { id: 'ashen-ward', name: 'Ashen Ward', cost: 1, type: 'power', rarity: 'uncommon',
    target: 'self', art: 'shield', hue: 220, power: 'ashenWard', up: { powerAmt: 6 }, powerAmt: 4 },
  { id: 'cinder-heart', name: 'Cinder Heart', cost: 1, type: 'power', rarity: 'uncommon',
    target: 'self', art: 'heart', hue: 350, power: 'cinderHeart', powerAmt: 1, up: { powerAmt: 2 } },
  { id: 'ember-rite', name: 'Ember Rite', cost: 1, type: 'power', rarity: 'uncommon',
    target: 'self', art: 'ember', hue: 18, power: 'emberRite', powerAmt: 2, up: { powerAmt: 3 } },
  { id: 'floodgate', name: 'Floodgate', cost: 2, type: 'attack', rarity: 'uncommon',
    target: 'all', art: 'wave', hue: 198, dmg: 11, weak: 1, up: { dmg: 15 } },
  { id: 'mirror-flame', name: 'Mirror Flame', cost: 1, type: 'skill', rarity: 'uncommon',
    target: 'self', art: 'mirror', hue: 280, blockPerEnemy: 5, up: { blockPerEnemy: 8 } },
  { id: 'stoke', name: 'Stoke the Wick', cost: 1, type: 'skill', rarity: 'uncommon',
    target: 'self', art: 'flame', hue: 38, strength: 2, exhaustSelf: true, up: { strength: 3 } },
  { id: 'chain-spark', name: 'Chain Spark', cost: 1, type: 'attack', rarity: 'uncommon',
    target: 'enemy', art: 'bolt', hue: 52, dmg: 8, splash: 4, up: { dmg: 11, splash: 6 } },
  { id: 'soot-step', name: 'Soot Step', cost: 0, type: 'skill', rarity: 'uncommon',
    target: 'self', art: 'smoke', hue: 240, block: 4, draw: 1, exhaustSelf: true, up: { block: 7 } },

  // --- rare ---
  { id: 'heart-bell-peal', name: 'Heart Bell Peal', cost: 3, type: 'attack', rarity: 'rare',
    target: 'all', art: 'bell', hue: 44, dmg: 18, vuln: 2, up: { dmg: 25 } },
  { id: 'immolate', name: 'Immolate', cost: 2, type: 'attack', rarity: 'rare',
    target: 'enemy', art: 'flame', hue: 4, dmgPerEmber: 3, consumeEmber: true, up: { dmgPerEmber: 4 } },
  { id: 'everburning', name: 'Everburning', cost: 2, type: 'power', rarity: 'rare',
    target: 'self', art: 'lantern', hue: 34, power: 'everburning', powerAmt: 1, up: { cost: 1 } },
  { id: 'phoenix-oil', name: 'Phoenix Oil', cost: 1, type: 'skill', rarity: 'rare',
    target: 'self', art: 'drop', hue: 26, heal: 12, exhaustSelf: true, up: { heal: 18 } },
  { id: 'clockwork-fury', name: 'Clockwork Fury', cost: 2, type: 'attack', rarity: 'rare',
    target: 'enemy', art: 'gear', hue: 190, dmg: 7, hits: 4, up: { dmg: 9 } },
  { id: 'dawn-breaks', name: 'Dawn Breaks', cost: 2, type: 'skill', rarity: 'rare',
    target: 'self', art: 'sun', hue: 48, block: 12, draw: 2, energy: 1, up: { block: 16, draw: 3 } },
  { id: 'grave-lantern', name: 'Grave Lantern', cost: 1, type: 'power', rarity: 'rare',
    target: 'self', art: 'lantern', hue: 130, power: 'graveLantern', powerAmt: 3, up: { powerAmt: 5 } },
  { id: 'wildfire', name: 'Wildfire', cost: 2, type: 'skill', rarity: 'rare',
    target: 'all', art: 'flame', hue: 14, ember: 6, up: { ember: 9 } },
];

export const CARD_BY_ID = Object.fromEntries(CARD_DEFS.map((c) => [c.id, c]));

export function starterDeckIds() {
  return [
    'spark-strike', 'spark-strike', 'spark-strike', 'spark-strike',
    'lantern-guard', 'lantern-guard', 'lantern-guard',
    'wick-lash', 'wick-lash', 'steady-flame',
  ];
}

let instanceCounter = 0;
export function makeCardInstance(id, upgraded = false) {
  instanceCounter += 1;
  return { uid: `c${instanceCounter}`, id, up: upgraded };
}

export function cardValues(instance) {
  const def = CARD_BY_ID[instance.id];
  return instance.up && def.up ? { ...def, ...def.up } : def;
}

export function cardDisplayName(instance) {
  const def = CARD_BY_ID[instance.id];
  return instance.up ? `${def.name}+` : def.name;
}

const POWER_TEXT = {
  ashenWard: (v) => `Gain <b>${v.powerAmt} Block</b> at the start of your turn.`,
  cinderHeart: (v) => `Whenever a card <b>Exhausts</b>, draw <b>${v.powerAmt}</b>.`,
  emberRite: (v) => `Your attacks apply <b>${v.powerAmt} Ember</b>.`,
  everburning: () => `Gain <b>1 Energy</b> at the start of your turn.`,
  graveLantern: (v) => `When an enemy dies, heal <b>${v.powerAmt} HP</b>.`,
};

export function cardTextLines(instance) {
  const v = cardValues(instance);
  const lines = [];
  if (v.dmg) lines.push(`Deal <b>${v.dmg}</b> damage${v.hits > 1 ? ` <b>${v.hits}</b> times` : ''}${v.target === 'all' ? ' to <b>ALL</b> enemies' : ''}.`);
  if (v.dmgPerBlock) lines.push(`Deal damage equal to your <b>Block</b>${v.dmgPerBlock > 1 ? ` <b>x${v.dmgPerBlock}</b>` : ''}.`);
  if (v.dmgPerEmber) lines.push(`Deal <b>${v.dmgPerEmber}</b> damage per <b>Ember</b>, then remove it.`);
  if (v.splash) lines.push(`Other enemies take <b>${v.splash}</b> damage.`);
  if (v.block) lines.push(`Gain <b>${v.block} Block</b>.`);
  if (v.blockPerEnemy) lines.push(`Gain <b>${v.blockPerEnemy} Block</b> per enemy.`);
  if (v.ember) lines.push(`Apply <b>${v.ember} Ember</b>${v.target === 'all' ? ' to <b>ALL</b> enemies' : ''}.`);
  if (v.doubleEmber) lines.push(`<b>Double</b> the enemy's Ember.`);
  if (v.vuln) lines.push(`Apply <b>${v.vuln} Vulnerable</b>${v.target === 'all' ? ' to ALL' : ''}.`);
  if (v.weak) lines.push(`Apply <b>${v.weak} Weak</b>${v.target === 'all' ? ' to ALL' : ''}.`);
  if (v.strength) lines.push(`Gain <b>${v.strength} Strength</b>.`);
  if (v.energy) lines.push(`Gain <b>${v.energy} Energy</b>.`);
  if (v.draw) lines.push(`Draw <b>${v.draw}</b> card${v.draw > 1 ? 's' : ''}.`);
  if (v.heal) lines.push(`Heal <b>${v.heal} HP</b>.`);
  if (v.power) lines.push(POWER_TEXT[v.power](v));
  if (v.exhaustSelf) lines.push('<b>Exhaust</b>.');
  return lines;
}

export function rewardPool(rarity) {
  return CARD_DEFS.filter((c) => c.rarity === rarity).map((c) => c.id);
}

export const RELIC_DEFS = [
  { id: 'brass-lantern', name: 'Brass Lantern', art: 'lantern',
    text: 'Draw 2 extra cards on the first turn of each fight.' },
  { id: 'iron-bell', name: 'Iron Bell', art: 'bell',
    text: 'Start each fight with 10 Block.' },
  { id: 'ember-vial', name: 'Ember Vial', art: 'drop',
    text: 'Enemies start each fight with 4 Ember.' },
  { id: 'wax-seal', name: 'Wax Seal', art: 'seal',
    text: 'Heal 7 HP after each fight.' },
  { id: 'copper-key', name: 'Copper Key', art: 'key',
    text: 'Gain 40% more gold from fights.' },
  { id: 'storm-coil', name: 'Storm Coil', art: 'bolt',
    text: 'Playing a Power grants 1 Energy.' },
  { id: 'thorn-wick', name: 'Thorn Wick', art: 'thorn',
    text: 'When an enemy hits you, it takes 4 damage.' },
  { id: 'tideglass', name: 'Tideglass Lens', art: 'mirror',
    text: 'Your first attack each turn applies 2 Vulnerable.' },
  { id: 'moon-moth', name: 'Moon Moth', art: 'moth',
    text: 'Resting heals 50% more; upgrading also heals 10 HP.' },
  { id: 'second-wick', name: 'Second Wick', art: 'flame',
    text: 'The first time you would die, survive at 30% HP instead.' },
  { id: 'gilded-gear', name: 'Gilded Gear', art: 'gear',
    text: 'Gain 1 Energy every other turn.' },
  { id: 'deep-bell', name: 'Deep Bell', art: 'bell',
    text: 'Max HP +14. Heal 14 HP now.' },
];

export const RELIC_BY_ID = Object.fromEntries(RELIC_DEFS.map((r) => [r.id, r]));
