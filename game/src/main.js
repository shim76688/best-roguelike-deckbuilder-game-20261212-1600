// Lanternfall boot and run flow: title -> map -> rooms -> boss -> dawn or dark.

import { makeRng } from './rng.js';
import {
  CARD_BY_ID, RELIC_DEFS, makeCardInstance, starterDeckIds, cardValues,
} from './cards.js';
import { encounterFor } from './enemies.js';
import { generateMap, nodeById, reachableIds } from './map.js';
import {
  startCombat, beginPlayerTurn, playCard, endPlayerTurn, canPlay, needsTarget,
  livingEnemies, combatRewards, rollCardRewards, healPlayer, hasRelic,
} from './combat.js';
import {
  topBarHtml, titleHtml, combatHtml, mapHtml, rewardHtml, shopHtml, restHtml,
  eventHtml, treasureHtml, endHtml, deckOverlayHtml,
} from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const stageEl = document.getElementById('stage');
const topbarEl = document.getElementById('topbar');
const screenEl = document.getElementById('screen');
const floatersEl = document.getElementById('floaters');
const overlayEl = document.getElementById('overlay');

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const shotMode = params.get('shot');

let run = null;
let rng = null;
let screen = 'title';
let reward = null;
let shop = null;
let currentEvent = null;
let treasure = null;
let overlayMode = null;
const ui = { selectedUid: null, hitUid: null };

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stageEl.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

const hooks = {
  log(text) {
    if (run && run.combat) {
      run.combat.log.push(text);
      if (run.combat.log.length > 30) run.combat.log.shift();
    }
  },
  floater(kind, text, targetUid, keep = false) {
    const spots = { player: [245, 300] };
    if (run && run.combat) {
      const slots = run.combat.enemies.length === 1 ? [880]
        : run.combat.enemies.length === 2 ? [700, 990] : [610, 850, 1090];
      run.combat.enemies.forEach((e, i) => { spots[e.uid] = [slots[i], 250]; });
    }
    const [x, y] = spots[targetUid] || [640, 300];
    const el = document.createElement('div');
    el.className = `floater ${kind}${keep ? ' keep' : ''}`;
    el.textContent = text;
    el.style.left = `${x + (keep ? 56 : Math.random() * 70 - 35)}px`;
    el.style.top = `${y + (keep ? -66 : Math.random() * 40 - 20)}px`;
    floatersEl.appendChild(el);
    if (!keep) setTimeout(() => el.remove(), 1200);
  },
  hit(uid) {
    ui.hitUid = uid;
    setTimeout(() => { if (ui.hitUid === uid) { ui.hitUid = null; render(); } }, 380);
  },
  sound(name) { if (sfx[name]) sfx[name](); },
  changed() { render(); },
};

function newRun(seed) {
  rng = makeRng(seed);
  run = {
    seed,
    hp: 78, maxHp: 78, gold: 99, floor: 0,
    deck: starterDeckIds().map((id) => makeCardInstance(id)),
    relics: ['brass-lantern'], map: generateMap(rng), currentNodeId: null,
    combat: null, secondWickUsed: false,
    stats: { fightsWon: 0, goldEarned: 0, turns: 0 },
  };
  reward = null; shop = null; currentEvent = null; treasure = null;
  ui.selectedUid = null;
  screen = 'map';
}

function gainRelic(id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'deep-bell') { run.maxHp += 14; run.hp = Math.min(run.maxHp, run.hp + 14); }
  sfx.relic();
}

function unownedRelic() {
  const pool = RELIC_DEFS.map((r) => r.id).filter((id) => !run.relics.includes(id));
  return pool.length ? rng.pick(pool) : null;
}

function render() {
  topbarEl.innerHTML = topBarHtml(screen === 'title' ? null : run, isMuted());
  if (screen === 'title') screenEl.innerHTML = titleHtml(seedParam || 'lanternfall');
  else if (screen === 'map') screenEl.innerHTML = mapHtml(run, reachableIds(run.map, run.currentNodeId));
  else if (screen === 'combat') screenEl.innerHTML = combatHtml(run, ui);
  else if (screen === 'reward') screenEl.innerHTML = rewardHtml(run, reward);
  else if (screen === 'shop') screenEl.innerHTML = shopHtml(run, shop);
  else if (screen === 'rest') screenEl.innerHTML = restHtml(run);
  else if (screen === 'event') screenEl.innerHTML = eventHtml(currentEvent);
  else if (screen === 'treasure') screenEl.innerHTML = treasureHtml(run, treasure.relicId, treasure.gold);
  else if (screen === 'victory') screenEl.innerHTML = endHtml(run, true);
  else if (screen === 'defeat') screenEl.innerHTML = endHtml(run, false);
  if (overlayMode && run) {
    overlayEl.hidden = false;
    overlayEl.innerHTML = deckOverlayHtml(run, overlayMode);
  } else {
    overlayEl.hidden = true;
    overlayEl.innerHTML = '';
  }
}

function enterNode(nodeId) {
  const node = nodeById(run.map, nodeId);
  if (!node) return;
  run.currentNodeId = nodeId;
  run.floor = node.floor;
  node.done = true;
  sfx.click();
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    const ids = encounterFor(rng, node.floor, node.type);
    startCombat(run, rng, ids, node.floor, node.type);
    beginPlayerTurn(run, rng, hooks);
    screen = 'combat';
  } else if (node.type === 'shop') {
    const ids = rollCardRewards(rng, 'elite');
    shop = {
      cards: ids.map((id) => ({
        instance: makeCardInstance(id),
        price: CARD_BY_ID[id].rarity === 'rare' ? rng.range(145, 175)
          : CARD_BY_ID[id].rarity === 'uncommon' ? rng.range(85, 110) : rng.range(48, 68),
        sold: false,
      })),
      relicId: unownedRelic(), relicPrice: rng.range(150, 190),
      relicSold: false, healed: false, removed: false,
    };
    screen = 'shop';
  } else if (node.type === 'rest') {
    screen = 'rest';
  } else if (node.type === 'treasure') {
    treasure = { relicId: unownedRelic(), gold: rng.range(35, 60) };
    gainRelic(treasure.relicId);
    run.gold += treasure.gold;
    run.stats.goldEarned += treasure.gold;
    sfx.coin();
    screen = 'treasure';
  } else if (node.type === 'event') {
    currentEvent = rollEvent();
    screen = 'event';
  }
  render();
}

function finishCombatIfOver() {
  const combat = run.combat;
  if (!combat || !combat.over) return false;
  run.stats.turns += combat.turn;
  if (!combat.won) {
    screen = 'defeat';
    sfx.defeat();
    render();
    return true;
  }
  run.stats.fightsWon += 1;
  if (combat.kind === 'boss') {
    screen = 'victory';
    sfx.victory();
    render();
    return true;
  }
  const { gold } = combatRewards(run, rng, combat.kind);
  run.gold += gold;
  run.stats.goldEarned += gold;
  const healed = healPlayer(run, 4 + (hasRelic(run, 'wax-seal') ? 7 : 0), hooks);
  const relicId = combat.kind === 'elite' ? unownedRelic() : null;
  if (relicId) gainRelic(relicId);
  reward = {
    title: combat.kind === 'elite' ? 'Elite Extinguished!' : 'The Way Down Is Clear',
    gold, healed, relicId,
    cards: rollCardRewards(rng, combat.kind).map((id) => makeCardInstance(id)),
  };
  sfx.coin();
  screen = 'reward';
  render();
  return true;
}

function tryPlayCard(instance) {
  if (screen !== 'combat' || !instance || !canPlay(run, instance)) return;
  if (needsTarget(instance) && livingEnemies(run.combat).length > 1) {
    ui.selectedUid = ui.selectedUid === instance.uid ? null : instance.uid;
    sfx.click();
    render();
    return;
  }
  ui.selectedUid = null;
  playCard(run, rng, instance, livingEnemies(run.combat)[0], hooks);
  if (!finishCombatIfOver()) render();
}

function rollEvent() {
  const events = [
    {
      title: 'The Sunken Shrine',
      body: 'A shrine to the first keeper glows beneath black water. Offerings of oil and coin ring a stone lantern that has burned, impossibly, for a century.',
      options: [
        { icon: 'flame', title: 'Pray at the Shrine', text: 'Heal 14 HP. The old light remembers you.',
          apply: () => { healPlayer(run, 14, hooks); } },
        { icon: 'coin', title: 'Take the Offerings', text: 'Gain 85 gold. Something in the dark takes note.',
          apply: () => { run.gold += 85; run.stats.goldEarned += 85; } },
        { icon: 'lantern', title: 'Study the Flame', text: 'Upgrade a random card in your deck.',
          apply: () => { const c = rng.pick(run.deck.filter((d) => !d.up)); if (c) c.up = true; } },
      ],
    },
    {
      title: 'A Door of Teeth',
      body: 'The stair ends at a door ringed with brass teeth. It will open for blood, for gold, or for a memory — it is not particular.',
      options: [
        { icon: 'heart', title: 'Pay in Blood', text: 'Lose 9 HP, gain a relic from beyond the door.',
          apply: () => { run.hp = Math.max(1, run.hp - 9); gainRelic(unownedRelic()); } },
        { icon: 'coin', title: 'Pay in Gold', text: 'Pay 70 gold to pass, and find 40 more inside. Net loss, no scars.',
          apply: () => { run.gold = Math.max(0, run.gold - 30); } },
        { icon: 'smoke', title: 'Forget a Card', text: 'The door eats one random card from your deck and swings wide.',
          apply: () => { if (run.deck.length > 5) run.deck.splice(rng.range(0, run.deck.length - 1), 1); } },
      ],
    },
    {
      title: 'The Moth Parliament',
      body: 'A hundred pale moths settle on the railing, wings spelling almost-words. They trade in warmth, and they drive a hard bargain.',
      options: [
        { icon: 'moth', title: 'Trade Warmth', text: 'Lose 6 HP, gain a rare card for your deck.',
          apply: () => {
            run.hp = Math.max(1, run.hp - 6);
            const rares = Object.values(CARD_BY_ID).filter((c) => c.rarity === 'rare');
            run.deck.push(makeCardInstance(rng.pick(rares).id));
          } },
        { icon: 'campfire', title: 'Share Your Fire', text: 'Heal 10 HP and gain 30 gold in dropped coins.',
          apply: () => { healPlayer(run, 10, hooks); run.gold += 30; run.stats.goldEarned += 30; } },
        { icon: 'wind', title: 'Wave Them Off', text: 'Nothing happens. The moths approve of your caution.',
          apply: () => {} },
      ],
    },
  ];
  return rng.pick(events);
}

const actions = {
  'start-run': () => { newRun(seedParam || `run-${Math.floor(Math.random() * 1e9)}`); sfx.relic(); render(); },
  'restart-run': () => { newRun(`run-${Math.floor(Math.random() * 1e9)}`); render(); },
  'enter-node': (uid) => enterNode(uid),
  'play-card': (uid) => tryPlayCard(run.combat.hand.find((c) => c.uid === uid)),
  'target-enemy': (uid) => {
    if (!ui.selectedUid) return;
    const instance = run.combat.hand.find((c) => c.uid === ui.selectedUid);
    const enemy = run.combat.enemies.find((e) => e.uid === uid);
    ui.selectedUid = null;
    if (instance && enemy && enemy.hp > 0) {
      playCard(run, rng, instance, enemy, hooks);
      if (!finishCombatIfOver()) render();
    } else render();
  },
  'end-turn': () => {
    if (screen !== 'combat') return;
    ui.selectedUid = null;
    endPlayerTurn(run, rng, hooks);
    if (!finishCombatIfOver()) render();
  },
  'take-reward': (uid) => {
    const picked = reward.cards.find((c) => c.uid === uid);
    if (picked) run.deck.push(picked);
    reward = null;
    screen = 'map';
    sfx.card();
    render();
  },
  'skip-reward': () => { reward = null; screen = 'map'; render(); },
  'buy-card': (uid) => {
    const item = shop.cards.find((c) => c.instance.uid === uid);
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      run.deck.push(item.instance);
      sfx.coin();
      render();
    }
  },
  'buy-relic': () => {
    if (shop.relicId && !shop.relicSold && run.gold >= shop.relicPrice) {
      run.gold -= shop.relicPrice;
      shop.relicSold = true;
      gainRelic(shop.relicId);
      render();
    }
  },
  'buy-heal': () => {
    if (!shop.healed && run.gold >= 45) {
      run.gold -= 45;
      shop.healed = true;
      healPlayer(run, 18, hooks);
      sfx.heal();
      render();
    }
  },
  'buy-remove': () => {
    if (!shop.removed && run.gold >= 60) { overlayMode = 'remove'; render(); }
  },
  'leave-room': () => { shop = null; treasure = null; screen = 'map'; render(); },
  'rest-heal': () => {
    const amt = Math.round(run.maxHp * 0.4 * (hasRelic(run, 'moon-moth') ? 1.5 : 1));
    healPlayer(run, amt, hooks);
    sfx.heal();
    screen = 'map';
    render();
  },
  'rest-upgrade': () => { overlayMode = 'upgrade'; render(); },
  'event-choice': (uid) => {
    const opt = currentEvent.options[Number(uid)];
    if (opt) opt.apply();
    currentEvent = null;
    sfx.relic();
    screen = 'map';
    render();
  },
  'view-deck': () => { if (run) { overlayMode = 'view'; render(); } },
  'close-overlay': () => {
    const wasUpgrade = overlayMode === 'upgrade';
    overlayMode = null;
    if (wasUpgrade && screen === 'rest') screen = 'rest';
    render();
  },
  'deck-pick': (uid) => {
    const instance = run.deck.find((c) => c.uid === uid);
    if (!instance) return;
    if (overlayMode === 'upgrade') {
      instance.up = true;
      if (hasRelic(run, 'moon-moth')) healPlayer(run, 10, hooks);
      overlayMode = null;
      screen = 'map';
      sfx.relic();
    } else if (overlayMode === 'remove') {
      run.gold -= 60;
      shop.removed = true;
      run.deck = run.deck.filter((c) => c.uid !== uid);
      overlayMode = null;
      sfx.coin();
    }
    render();
  },
  'toggle-mute': () => { setMuted(!isMuted()); render(); },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.action];
  if (action) action(el.dataset.uid);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (overlayMode) { overlayMode = null; render(); }
    else if (ui.selectedUid) { ui.selectedUid = null; render(); }
    return;
  }
  if (screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    actions['start-run']();
    return;
  }
  if (screen !== 'combat' || overlayMode) return;
  if (event.key.toLowerCase() === 'e') { actions['end-turn'](); return; }
  const index = Number(event.key) - 1;
  if (index >= 0 && index < run.combat.hand.length) tryPlayCard(run.combat.hand[index]);
});

// --- screenshot staging: real game states, arranged for the camera ---
function stageShot(kind) {
  newRun(seedParam || 'lanternfall-shot');
  run.hp = 58;
  run.gold = 187;
  run.floor = 5;
  run.deck.push(
    makeCardInstance('pyre-blast', true), makeCardInstance('bell-toll'),
    makeCardInstance('fan-the-flames'), makeCardInstance('iron-lantern'),
    makeCardInstance('ember-rite'), makeCardInstance('chain-spark'),
    makeCardInstance('floodgate'), makeCardInstance('kindling'),
  );
  gainRelic('brass-lantern');
  gainRelic('ember-vial');
  gainRelic('tideglass');
  if (kind === 'map') {
    // Walk a plausible road so cleared rooms and the frontier both show.
    let node = run.map.columns[0][1];
    for (let floor = 0; floor < 4; floor++) {
      node.done = true;
      run.currentNodeId = node.id;
      node = nodeById(run.map, node.next[0]);
    }
    run.floor = 3;
    screen = 'map';
  } else if (kind === 'reward') {
    reward = {
      title: 'Elite Extinguished!', gold: 52, healed: 0, relicId: 'storm-coil',
      cards: [makeCardInstance('immolate'), makeCardInstance('dawn-breaks'), makeCardInstance('clockwork-fury')],
    };
    gainRelic('storm-coil');
    screen = 'reward';
  } else if (kind === 'boss') {
    run.floor = 9;
    startCombat(run, rng, ['heart-bell-titan', 'candle-wisp'], 9, 'boss');
    beginPlayerTurn(run, rng, hooks);
    const titan = run.combat.enemies[0];
    titan.hp = 118;
    titan.phase2 = true;
    titan.status = { ember: 9, vuln: 2, weak: 0, str: 2 };
    titan.intent = { kind: 'attack', dmg: 15, hits: 1, label: 'Cataclysm Toll' };
    run.combat.enemies[1].hp = 24;
    run.combat.enemies[1].maxHp = 31;
    run.combat.enemies[1].intent = { kind: 'buff', str: 2, label: 'Feed the Flame' };
    run.combat.hand = ['heart-bell-peal', 'immolate', 'iron-lantern', 'fan-the-flames', 'cinder-jab']
      .map((id, i) => makeCardInstance(id, i === 2));
    run.combat.drawPile = run.deck.slice(0, 9);
    run.combat.discardPile = run.deck.slice(9, 13);
    run.combat.playerBlock = 12;
    run.combat.turn = 6;
    run.combat.log = [
      '<b>The Titan cracks open</b> — its tolling grows furious (+2 Strength)!',
      'You play <b>Iron Lantern+</b>.',
      '<b>Turn 6</b> — end this, keeper.',
    ];
    screen = 'combat';
  } else {
    // combat: mid-fight against two telegraphing creatures
    startCombat(run, rng, ['soot-knight', 'drowned-moth'], 5, 'fight');
    beginPlayerTurn(run, rng, hooks);
    const [knight, moth] = run.combat.enemies;
    knight.hp = 41;
    knight.block = 8;
    knight.status = { ember: 6, vuln: 2, weak: 0, str: 0 };
    knight.intent = { kind: 'attack', dmg: 13, hits: 1, label: 'Ashen Blade' };
    moth.hp = 19;
    moth.status = { ember: 3, vuln: 0, weak: 1, str: 0 };
    moth.intent = { kind: 'hex', weak: 2, label: 'Dust Hex' };
    run.combat.hand = ['pyre-blast', 'bell-toll', 'tide-shield', 'fan-the-flames', 'cinder-jab', 'steady-flame']
      .map((id, i) => makeCardInstance(id, i === 0));
    run.combat.drawPile = run.deck.slice(0, 8);
    run.combat.discardPile = run.deck.slice(8, 12);
    run.combat.playerBlock = 9;
    run.combat.turn = 3;
    run.combat.log = [
      'You play <b>Ember Rite</b>.',
      '<b>Soot Knight</b> smoulders for <b>7</b> Ember damage.',
      '<b>Turn 3</b> — your move, keeper.',
    ];
    screen = 'combat';
    hooks.floater('dmg', '-16', knight.uid, true);
  }
  render();
}

if (shotMode) stageShot(shotMode);
else render();

// Small handle for automated play-testing.
window.__lanternfall = {
  get screen() { return screen; },
  get run() { return run; },
  actions,
};
