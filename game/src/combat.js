// Combat rules: piles, energy, statuses, intents resolving, powers and relic hooks.
// The UI layer passes a hooks object { floater(kind, text, target), log(text), sound(name), changed() }.

import { CARD_DEFS, cardValues, cardDisplayName } from './cards.js';
import { spawnEnemy, chooseIntent } from './enemies.js';

export function hasRelic(run, id) { return run.relics.includes(id); }

export function startCombat(run, rng, enemyIds, floor, kind) {
  const combat = {
    kind, floor, turn: 0, over: false, won: false,
    enemies: enemyIds.map((id) => spawnEnemy(rng, id, floor)),
    drawPile: rng.shuffle(run.deck.slice()),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3,
    playerBlock: 0,
    playerStatus: { weak: 0, vuln: 0, str: 0, dex: 0 },
    powers: {},
    attacksPlayedThisTurn: 0,
    log: [],
  };
  run.combat = combat;
  if (combat.enemies.length > 1) {
    for (const e of combat.enemies) {
      if (!e.boss) { e.maxHp = Math.round(e.maxHp * 0.88); e.hp = e.maxHp; }
    }
  }
  if (hasRelic(run, 'iron-bell')) combat.playerBlock += 10;
  if (hasRelic(run, 'ember-vial')) for (const e of combat.enemies) e.status.ember += 4;
  for (const e of combat.enemies) chooseIntent(rng, e);
  return combat;
}

export function livingEnemies(combat) { return combat.enemies.filter((e) => e.hp > 0); }

export function drawCards(run, rng, count, hooks) {
  const combat = run.combat;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      hooks.log('Discard pile shuffled into the draw pile.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, rng, hooks) {
  const combat = run.combat;
  combat.turn += 1;
  combat.playerBlock = combat.powers.ashenWard || 0;
  combat.energy = combat.maxEnergy
    + (combat.powers.everburning || 0)
    + (hasRelic(run, 'gilded-gear') && combat.turn % 2 === 0 ? 1 : 0);
  combat.attacksPlayedThisTurn = 0;
  const opening = combat.turn === 1 && hasRelic(run, 'brass-lantern') ? 2 : 0;
  drawCards(run, rng, 5 + opening, hooks);
  hooks.log(`<b>Turn ${combat.turn}</b> — your move, keeper.`);
}

function applyDamageToEnemy(run, enemy, raw, hooks, sourceLabel) {
  if (enemy.hp <= 0) return 0;
  let amount = Math.max(0, Math.round(raw));
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  amount -= blocked;
  enemy.hp -= amount;
  if (blocked > 0) hooks.floater('blocked', `Blocked ${blocked}`, enemy.uid);
  if (amount > 0) hooks.floater('dmg', `-${amount}`, enemy.uid);
  hooks.hit(enemy.uid);
  if (enemy.boss && !enemy.phase2 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase2 = true;
    enemy.status.str += 2;
    hooks.log('<b>The Titan cracks open</b> — its tolling grows furious (+2 Strength)!');
    hooks.floater('info', 'ENRAGED!', enemy.uid);
  }
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    hooks.log(`<b>${enemy.name}</b> is extinguished${sourceLabel ? ` by ${sourceLabel}` : ''}.`);
    const heal = run.combat.powers.graveLantern || 0;
    if (heal) healPlayer(run, heal, hooks);
  }
  return amount;
}

export function healPlayer(run, amount, hooks) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  if (run.hp > before) hooks.floater('heal', `+${run.hp - before}`, 'player');
  return run.hp - before;
}

export function damagePlayer(run, raw, hooks, attacker) {
  const combat = run.combat;
  let amount = Math.max(0, Math.round(raw));
  if (combat.playerStatus.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(combat.playerBlock, amount);
  combat.playerBlock -= blocked;
  amount -= blocked;
  if (blocked > 0) hooks.floater('blocked', `Blocked ${blocked}`, 'player');
  if (amount > 0) {
    run.hp -= amount;
    hooks.floater('dmg', `-${amount}`, 'player');
    hooks.hit('player');
    hooks.sound('hurt');
    if (attacker && hasRelic(run, 'thorn-wick') && attacker.hp > 0) {
      applyDamageToEnemy(run, attacker, 4, hooks, 'Thorn Wick');
    }
  }
  if (run.hp <= 0) {
    if (hasRelic(run, 'second-wick') && !run.secondWickUsed) {
      run.secondWickUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.3));
      hooks.log('<b>Second Wick flares!</b> You refuse to go dark.');
      hooks.floater('heal', 'SECOND WICK!', 'player');
      hooks.sound('relic');
    } else {
      run.hp = 0;
      combat.over = true;
      combat.won = false;
    }
  }
  return amount;
}

function attackDamage(run, base, enemy) {
  const combat = run.combat;
  let dmg = base + combat.playerStatus.str;
  if (combat.playerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (enemy && enemy.status.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function canPlay(run, instance) {
  const combat = run.combat;
  if (!combat || combat.over) return false;
  return cardValues(instance).cost <= combat.energy;
}

export function needsTarget(instance) {
  return cardValues(instance).target === 'enemy';
}

export function playCard(run, rng, instance, targetEnemy, hooks) {
  const combat = run.combat;
  const v = cardValues(instance);
  if (!canPlay(run, instance)) return false;
  const handIndex = combat.hand.indexOf(instance);
  if (handIndex === -1) return false;
  combat.hand.splice(handIndex, 1);
  combat.energy -= v.cost;
  hooks.log(`You play <b>${cardDisplayName(instance)}</b>.`);
  hooks.sound(v.type === 'attack' ? 'attack' : 'card');

  const targets = v.target === 'all'
    ? livingEnemies(combat)
    : v.target === 'enemy'
      ? [targetEnemy && targetEnemy.hp > 0 ? targetEnemy : livingEnemies(combat)[0]].filter(Boolean)
      : [];

  if (v.type === 'attack') {
    combat.attacksPlayedThisTurn += 1;
    if (hasRelic(run, 'tideglass') && combat.attacksPlayedThisTurn === 1) {
      for (const t of targets) t.status.vuln += 2;
      hooks.log('Tideglass Lens: first attack applies <b>2 Vulnerable</b>.');
    }
  }

  for (const enemy of targets) {
    if (v.dmg) {
      const hits = v.hits || 1;
      for (let h = 0; h < hits && enemy.hp > 0; h++) {
        applyDamageToEnemy(run, enemy, attackDamage(run, v.dmg, enemy), hooks);
      }
    }
    if (v.dmgPerBlock) {
      const raw = combat.playerBlock * v.dmgPerBlock;
      applyDamageToEnemy(run, enemy, attackDamage(run, raw - combat.playerStatus.str, enemy), hooks);
    }
    if (v.dmgPerEmber) {
      const raw = enemy.status.ember * v.dmgPerEmber;
      if (v.consumeEmber) enemy.status.ember = 0;
      applyDamageToEnemy(run, enemy, attackDamage(run, raw, enemy), hooks);
    }
    if (v.splash) {
      for (const other of livingEnemies(combat)) {
        if (other !== enemy) applyDamageToEnemy(run, other, v.splash, hooks);
      }
    }
    if (enemy.hp > 0) {
      if (v.ember) { enemy.status.ember += v.ember; hooks.floater('info', `Ember +${v.ember}`, enemy.uid); }
      if (v.doubleEmber) { enemy.status.ember *= 2; hooks.floater('info', `Ember ${enemy.status.ember}!`, enemy.uid); }
      if (v.vuln) enemy.status.vuln += v.vuln;
      if (v.weak) enemy.status.weak += v.weak;
    }
  }
  if (v.type === 'attack' && combat.powers.emberRite) {
    for (const enemy of targets) if (enemy.hp > 0) enemy.status.ember += combat.powers.emberRite;
  }

  if (v.block) {
    combat.playerBlock += v.block + combat.playerStatus.dex;
    hooks.floater('blocked', `+${v.block + combat.playerStatus.dex} Block`, 'player');
    hooks.sound('block');
  }
  if (v.blockPerEnemy) {
    const gained = v.blockPerEnemy * livingEnemies(combat).length;
    combat.playerBlock += gained;
    hooks.floater('blocked', `+${gained} Block`, 'player');
  }
  if (v.strength) combat.playerStatus.str += v.strength;
  if (v.energy) combat.energy += v.energy;
  if (v.heal) { healPlayer(run, v.heal, hooks); hooks.sound('heal'); }
  if (v.power) {
    combat.powers[v.power] = (combat.powers[v.power] || 0) + (v.power === 'everburning' ? 1 : v.powerAmt);
    hooks.floater('info', `${cardDisplayName(instance)}!`, 'player');
    if (hasRelic(run, 'storm-coil')) combat.energy += 1;
  }
  if (v.draw) drawCards(run, rng, v.draw, hooks);

  if (v.type === 'power' || v.exhaustSelf) {
    combat.exhaustPile.push(instance);
    const cinder = combat.powers.cinderHeart || 0;
    if (cinder && v.exhaustSelf) drawCards(run, rng, cinder, hooks);
  } else {
    combat.discardPile.push(instance);
  }

  if (!livingEnemies(combat).length) { combat.over = true; combat.won = true; }
  hooks.changed();
  return true;
}

export function endPlayerTurn(run, rng, hooks) {
  const combat = run.combat;
  if (combat.over) return;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  hooks.sound('turn');
  // Enemies act on the intents they telegraphed.
  for (const enemy of livingEnemies(combat)) {
    if (combat.over) break;
    if (enemy.status.ember > 0) {
      const burn = enemy.status.ember;
      enemy.status.ember = Math.max(0, enemy.status.ember - 1);
      hooks.log(`<b>${enemy.name}</b> smoulders for <b>${burn}</b> Ember damage.`);
      applyDamageToEnemy(run, enemy, burn, hooks, 'Ember');
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const it = enemy.intent;
    if (!it) continue;
    if (it.kind === 'attack') {
      const per = Math.max(0, Math.floor((it.dmg + enemy.status.str) * (enemy.status.weak > 0 ? 0.75 : 1)));
      hooks.log(`<b>${enemy.name}</b> uses ${it.label} for <b>${per}${it.hits > 1 ? ` x${it.hits}` : ''}</b>.`);
      for (let h = 0; h < (it.hits || 1) && !combat.over; h++) damagePlayer(run, per, hooks, enemy);
    } else if (it.kind === 'block') {
      enemy.block += it.amt;
      if (it.str) enemy.status.str += it.str;
      hooks.log(`<b>${enemy.name}</b> uses ${it.label}: <b>${it.amt} Block</b>${it.str ? `, +${it.str} Strength` : ''}.`);
    } else if (it.kind === 'buff') {
      enemy.status.str += it.str;
      hooks.log(`<b>${enemy.name}</b> uses ${it.label}: <b>+${it.str} Strength</b>.`);
      hooks.floater('info', `+${it.str} STR`, enemy.uid);
    } else if (it.kind === 'hex') {
      if (it.weak) combat.playerStatus.weak += it.weak;
      if (it.vuln) combat.playerStatus.vuln += it.vuln;
      hooks.log(`<b>${enemy.name}</b> uses ${it.label} on you.`);
      hooks.floater('info', it.label, 'player');
    }
    if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
  }
  if (combat.playerStatus.weak > 0) combat.playerStatus.weak -= 1;
  if (combat.playerStatus.vuln > 0) combat.playerStatus.vuln -= 1;
  if (!livingEnemies(combat).length && !combat.over) { combat.over = true; combat.won = true; }
  if (!combat.over) {
    for (const enemy of livingEnemies(combat)) chooseIntent(rng, enemy);
    beginPlayerTurn(run, rng, hooks);
  }
  hooks.changed();
}

export function combatRewards(run, rng, kind) {
  let gold = kind === 'boss' ? 0 : kind === 'elite' ? rng.range(38, 55) : rng.range(14, 26);
  if (hasRelic(run, 'copper-key')) gold = Math.round(gold * 1.4);
  return { gold };
}

export function rollCardRewards(rng, kind) {
  const picks = [];
  const seen = new Set();
  let guard = 0;
  while (picks.length < 3 && guard++ < 80) {
    const rarity = rng.weighted(kind === 'elite'
      ? [{ value: 'rare', weight: 22 }, { value: 'uncommon', weight: 48 }, { value: 'common', weight: 30 }]
      : [{ value: 'rare', weight: 7 }, { value: 'uncommon', weight: 33 }, { value: 'common', weight: 60 }]);
    const pool = { common: [], uncommon: [], rare: [] };
    // filled by caller-independent import below to avoid a cycle in data tables
    for (const id of REWARD_IDS[rarity]) pool[rarity].push(id);
    const id = rng.pick(pool[rarity]);
    if (seen.has(id)) continue;
    seen.add(id);
    picks.push(id);
  }
  return picks;
}

const REWARD_IDS = {
  common: CARD_DEFS.filter((c) => c.rarity === 'common').map((c) => c.id),
  uncommon: CARD_DEFS.filter((c) => c.rarity === 'uncommon').map((c) => c.id),
  rare: CARD_DEFS.filter((c) => c.rarity === 'rare').map((c) => c.id),
};
