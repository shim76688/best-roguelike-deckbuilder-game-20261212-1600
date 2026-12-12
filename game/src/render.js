// All drawing: inline SVG icons and figures, card faces, and one builder per screen.

import { CARD_BY_ID, RELIC_BY_ID, cardDisplayName, cardTextLines, cardValues } from './cards.js';
import { NODE_INFO, nodePosition } from './map.js';
import { intentSummary } from './enemies.js';

const ICON_PATHS = {
  flame: 'M32 4 C40 18 52 24 52 40 a20 20 0 1 1 -40 0 C12 26 24 18 32 4 Z M32 30 c5 7 10 10 10 17 a10 10 0 1 1 -20 0 c0-7 5-10 10-17Z',
  lantern: 'M24 8 h16 M20 16 h24 l-3 34 h-18 Z M32 24 c6 8 9 12 9 18 a9 9 0 1 1 -18 0 c0-6 3-10 9-18Z M18 56 h28',
  bell: 'M32 8 a6 6 0 1 1 .1 0 M18 44 c0-16 6-26 14-26 s14 10 14 26 l5 8 H13 Z M26 58 a6 6 0 0 0 12 0',
  wave: 'M4 26 c9-10 18-10 27 0 s18 10 27 0 M4 42 c9-10 18-10 27 0 s18 10 27 0',
  drop: 'M32 5 C40 20 50 30 50 42 a18 18 0 1 1 -36 0 C14 30 24 20 32 5Z',
  shard: 'M32 4 L48 30 L36 60 L20 44 L14 18 Z M32 4 L30 60 M14 18 L48 30',
  smoke: 'M16 50 a12 12 0 1 1 8-21 a15 15 0 0 1 26 4 a11 11 0 1 1 -4 17 Z',
  ember: 'M32 10 l6 16 16 2 -12 11 4 16 -14-9 -14 9 4-16 L10 28 l16-2 Z',
  lash: 'M10 54 C26 44 20 24 38 16 M38 16 l14-8 -4 14 M14 58 l8-8',
  heart: 'M32 56 C14 42 8 30 8 20 a12 12 0 0 1 24-4 a12 12 0 0 1 24 4 c0 10-6 22-24 36Z',
  book: 'M14 10 h30 a6 6 0 0 1 6 6 v38 H20 a6 6 0 0 1 -6-6 Z M14 48 a6 6 0 0 1 6-6 h30 M24 22 h16 M24 32 h12',
  fan: 'M32 56 L10 22 a30 30 0 0 1 44 0 Z M32 56 L20 16 M32 56 V12 M32 56 L44 16',
  gear: 'M32 14 a18 18 0 1 0 .1 0 M32 24 a8 8 0 1 0 .1 0 M32 4 v10 M32 50 v10 M4 32 h10 M50 32 h10 M12 12 l7 7 M45 45 l7 7 M52 12 l-7 7 M19 45 l-7 7',
  wind: 'M8 24 h30 a9 9 0 1 0 -9-9 M4 38 h40 a9 9 0 1 1 -9 9 M10 52 h22',
  shield: 'M32 5 L54 13 v20 c0 15-10 24-22 29 C20 57 10 48 10 33 V13 Z M32 16 v30 M20 24 h24',
  mirror: 'M32 6 a20 24 0 1 0 .1 0 M22 44 l-6 14 M42 44 l6 14 M24 24 l12-10 M28 36 l14-12',
  bolt: 'M36 4 L14 38 h14 L24 60 L50 24 H36 Z',
  sun: 'M32 20 a12 12 0 1 0 .1 0 M32 4 v8 M32 52 v8 M4 32 h8 M52 32 h8 M12 12 l6 6 M46 46 l6 6 M52 12 l-6 6 M18 46 l-6 6',
  arc: 'M8 52 A34 34 0 0 1 56 20 M56 20 l-14 0 M56 20 l-2 14',
  swords: 'M14 10 L44 40 M44 40 l6 6 M12 22 l10-10 M50 10 L20 40 M20 40 l-6 6 M52 22 L42 12',
  crown: 'M8 48 L12 20 L26 34 L32 14 L38 34 L52 20 L56 48 Z M10 56 h44',
  campfire: 'M32 6 c7 12 16 17 16 29 a16 16 0 1 1 -32 0 c0-12 9-17 16-29Z M12 58 L52 46 M52 58 L12 46',
  coin: 'M32 8 a24 24 0 1 0 .1 0 M32 20 v24 M24 26 c0-4 16-4 16 2 c0 7-16 4-16 10 c0 6 16 6 16 1',
  chest: 'M10 28 h44 v26 H10 Z M10 28 a22 14 0 0 1 44 0 M26 28 h12 v12 h-12 Z',
  question: 'M22 22 a10 10 0 1 1 14 8 c-3 2-4 4-4 8 M32 52 h.1',
  key: 'M22 42 a14 14 0 1 1 14-14 M32 32 L56 8 M46 18 l8 8 M38 26 l6 6',
  seal: 'M32 8 a18 18 0 1 0 .1 0 M24 40 l-6 18 l14-8 l14 8 l-6-18',
  thorn: 'M32 58 C32 38 30 22 22 8 M32 40 c8-2 13-8 15-16 M31 28 c-7-2-11-7-13-14',
  moth: 'M32 22 v30 M32 30 C18 12 6 14 8 28 c2 12 16 12 24 6 M32 30 c14-18 26-16 24-2 c-2 12-16 12-24 6 M26 14 c-3-6-8-8-12-8 M38 14 c3-6 8-8 12-8',
};

export function iconSvg(name, color = 'currentColor') {
  const path = ICON_PATHS[name] || ICON_PATHS.flame;
  return `<svg viewBox="0 0 64 64" fill="none" stroke="${color}" stroke-width="4.4"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
}

export function cardArtSvg(def) {
  const h = def.hue;
  return `<svg viewBox="0 0 64 64" aria-hidden="true">
    <defs><radialGradient id="g${def.id}" cx="50%" cy="38%">
      <stop offset="0%" stop-color="hsl(${h} 90% 78%)"/>
      <stop offset="100%" stop-color="hsl(${h} 75% 34%)"/></radialGradient></defs>
    <rect width="64" height="64" fill="url(#g${def.id})"/>
    <circle cx="32" cy="30" r="21" fill="hsl(${h} 95% 88% / .35)"/>
    <g transform="translate(9 9) scale(.72)" fill="none" stroke="hsl(${h} 85% 16%)"
      stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      <path d="${ICON_PATHS[def.art] || ICON_PATHS.flame}"/></g></svg>`;
}

export function cardHtml(instance, opts = {}) {
  const def = CARD_BY_ID[instance.id];
  const v = cardValues(instance);
  const classes = ['card', def.type, `rarity-${def.rarity}`];
  if (opts.big) classes.push('big');
  if (opts.playable) classes.push('playable');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.selected) classes.push('selected');
  const attrs = opts.action ? ` data-action="${opts.action}" data-uid="${instance.uid}"` : '';
  const key = opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : '';
  return `<div class="${classes.join(' ')}"${attrs} role="button" title="${def.name}">
    <div class="cost">${v.cost}</div>${key}
    <div class="cname">${cardDisplayName(instance)}</div>
    <div class="cart">${cardArtSvg(def)}</div>
    <div class="ctype">${def.type.toUpperCase()}</div>
    <div class="ctext">${cardTextLines(instance).join('<br>')}</div>
    <div class="rarity">${def.rarity.toUpperCase()}</div>
  </div>`;
}

function eyes(x1, x2, y, r = 5) {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="#fff7d6"/>
          <circle cx="${x2}" cy="${y}" r="${r}" fill="#fff7d6"/>
          <circle cx="${x1}" cy="${y}" r="${r * 0.45}" fill="#1a0f05"/>
          <circle cx="${x2}" cy="${y}" r="${r * 0.45}" fill="#1a0f05"/>`;
}

export function figureSvg(shape, hue, boss = false) {
  const body = `hsl(${hue} 55% 42%)`;
  const dark = `hsl(${hue} 60% 24%)`;
  const light = `hsl(${hue} 80% 68%)`;
  const shapes = {
    keeper: `<path d="M100 18 C128 18 142 44 140 78 L152 212 L48 212 L60 78 C58 44 72 18 100 18Z" fill="#14324f"/>
      <path d="M100 34 C120 34 130 54 129 80 L136 212 L64 212 L71 80 C70 54 80 34 100 34Z" fill="#1f4d78"/>
      <circle cx="100" cy="66" r="24" fill="#f2c99a"/>
      <path d="M74 62 a26 26 0 0 1 52 0 l-4-20 a30 24 0 0 0 -44 0Z" fill="#0d2740"/>
      ${eyes(91, 109, 68, 3.6)}
      <path d="M92 82 q8 6 16 0" stroke="#8a5a34" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M76 96 h48 l-6 16 H82Z" fill="#c2542a"/>
      <rect x="70" y="146" width="60" height="12" rx="5" fill="#3a2a10"/>
      <rect x="93" y="145" width="14" height="14" rx="3" fill="#ffd97a"/>
      <path d="M128 112 L160 132" stroke="#1f4d78" stroke-width="17" stroke-linecap="round"/>
      <circle cx="168" cy="152" r="36" fill="rgba(255,190,80,.38)"/>
      <rect x="152" y="130" width="32" height="44" rx="7" fill="#3a2a10" stroke="#ffd97a" stroke-width="4"/>
      <path d="M168 140 c7 9 10 13 10 19 a10 10 0 1 1 -20 0 c0-6 3-10 10-19Z" fill="#ffb02e"/>
      <rect x="158" y="118" width="20" height="9" rx="4" fill="#ffd97a"/>`,
    moth: `<ellipse cx="52" cy="92" rx="52" ry="76" fill="${body}" transform="rotate(-24 52 92)"/>
      <ellipse cx="148" cy="92" rx="52" ry="76" fill="${body}" transform="rotate(24 148 92)"/>
      <ellipse cx="52" cy="92" rx="30" ry="48" fill="${light}" opacity=".55" transform="rotate(-24 52 92)"/>
      <ellipse cx="148" cy="92" rx="30" ry="48" fill="${light}" opacity=".55" transform="rotate(24 148 92)"/>
      <ellipse cx="100" cy="118" rx="27" ry="66" fill="${dark}"/>
      <circle cx="100" cy="52" r="26" fill="${dark}"/>${eyes(90, 110, 50, 6)}
      <path d="M86 32 C70 8 52 4 40 10 M114 32 C130 8 148 4 160 10" stroke="${light}" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    eel: `<path d="M30 190 C90 150 40 110 96 84 C140 64 128 30 164 18 L178 52 C146 66 160 96 118 118 C72 142 118 168 66 200 Z" fill="${body}"/>
      <path d="M30 190 C90 150 40 110 96 84" stroke="${light}" stroke-width="9" fill="none" opacity=".7"/>
      <circle cx="162" cy="38" r="24" fill="${dark}"/>${eyes(156, 174, 34, 5)}
      <path d="M146 52 l10 8 8-9 8 9 8-8" stroke="#fff" stroke-width="4" fill="none"/>`,
    wisp: `<path d="M100 12 C126 52 152 76 152 122 a52 52 0 1 1 -104 0 C48 76 74 52 100 12Z" fill="${body}"/>
      <path d="M100 62 C116 88 128 102 128 128 a28 28 0 1 1 -56 0 C72 102 84 88 100 62Z" fill="${light}"/>
      ${eyes(86, 114, 118, 7)}<path d="M84 146 q16 12 32 0" stroke="#5c2c05" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    crab: `<ellipse cx="100" cy="128" rx="66" ry="50" fill="${body}"/>
      <circle cx="100" cy="128" r="30" fill="none" stroke="${dark}" stroke-width="11" stroke-dasharray="10 8"/>
      <circle cx="34" cy="74" r="30" fill="${dark}"/><circle cx="166" cy="74" r="30" fill="${dark}"/>
      <path d="M34 58 l18 14 M166 58 l-18 14" stroke="${light}" stroke-width="8" stroke-linecap="round"/>
      <path d="M44 168 l-30 26 M72 178 l-16 28 M128 178 l16 28 M156 168 l30 26" stroke="${dark}" stroke-width="11" stroke-linecap="round"/>
      ${eyes(82, 118, 96, 7)}`,
    ringer: `<path d="M100 58 L150 208 L50 208 Z" fill="${dark}"/>
      <circle cx="100" cy="44" r="28" fill="${body}"/>
      <path d="M62 40 a38 30 0 0 1 76 0 Z" fill="${light}"/>
      ${eyes(89, 111, 46, 5)}
      <path d="M132 96 L172 150" stroke="${body}" stroke-width="14" stroke-linecap="round"/>
      <path d="M150 128 h44 l-6 44 h-32 Z" fill="#8a6a2a" stroke="#ffd97a" stroke-width="4"/>
      <circle cx="172" cy="182" r="9" fill="#ffd97a"/>`,
    serpent: `<path d="M44 204 C120 190 60 138 118 116 C164 98 140 52 176 34 L190 70 C158 86 186 122 132 144 C78 166 140 188 84 208 Z" fill="${body}"/>
      <path d="M52 196 C116 182 68 140 118 118" stroke="${light}" stroke-width="10" fill="none" opacity=".75"/>
      <circle cx="178" cy="50" r="25" fill="${dark}"/>${eyes(170, 188, 46, 5)}
      <path d="M196 62 l18 4 -14 8" stroke="#ff6a8a" stroke-width="5" fill="none"/>`,
    knight: `<path d="M62 208 L70 96 h60 L138 208 Z" fill="${dark}"/>
      <rect x="66" y="88" width="68" height="66" rx="12" fill="${body}"/>
      <path d="M68 88 a32 36 0 0 1 64 0 Z" fill="${light}"/>
      <rect x="78" y="62" width="44" height="11" rx="5" fill="#14081f"/>
      <circle cx="90" cy="67" r="4" fill="#ff5a4d"/><circle cx="110" cy="67" r="4" fill="#ff5a4d"/>
      <path d="M100 26 c10-16 26-18 34-8 c-12 2-18 8-22 16Z" fill="#ff7a3c"/>
      <path d="M138 104 L182 52" stroke="#dfe9f5" stroke-width="10" stroke-linecap="round"/>
      <path d="M40 104 h34 v58 c0 20-17 30-17 30 c0 0-17-10-17-30Z" fill="${body}" stroke="${light}" stroke-width="4"/>`,
    thief: `<path d="M100 40 L146 208 L54 208 Z" fill="${dark}"/>
      <circle cx="100" cy="58" r="27" fill="${body}"/>
      <path d="M66 58 a34 30 0 0 1 68 0 l-8 14 H74Z" fill="#1c0f2c"/>
      ${eyes(90, 110, 60, 4.5)}
      <path d="M58 118 L16 156 M142 118 L184 84" stroke="${body}" stroke-width="13" stroke-linecap="round"/>
      <path d="M184 84 l18-22 M16 156 l-12 20" stroke="#e8f2ff" stroke-width="7" stroke-linecap="round"/>
      <rect x="86" y="126" width="28" height="36" rx="6" fill="#2c1c08" stroke="#ffd97a" stroke-width="4"/>`,
    choir: `<path d="M36 208 C30 120 44 66 70 52 C60 120 62 168 70 208Z" fill="${dark}"/>
      <path d="M164 208 C170 120 156 66 130 52 C140 120 138 168 130 208Z" fill="${dark}"/>
      <path d="M100 30 L142 208 L58 208Z" fill="${body}"/>
      <circle cx="70" cy="46" r="23" fill="${light}"/><circle cx="130" cy="46" r="23" fill="${light}"/>
      <circle cx="100" cy="38" r="27" fill="#e8f2ff"/>
      ${eyes(90, 110, 36, 5)}<ellipse cx="100" cy="58" rx="9" ry="13" fill="#24103c"/>
      ${eyes(63, 77, 44, 4)}${eyes(123, 137, 44, 4)}`,
    golem: `<rect x="52" y="76" width="96" height="104" rx="20" fill="${dark}"/>
      <rect x="66" y="30" width="68" height="58" rx="14" fill="${body}"/>
      <rect x="80" y="52" width="40" height="10" rx="5" fill="#ffb02e"/>
      <circle cx="100" cy="126" r="30" fill="#2c1405"/>
      <path d="M100 104 c12 15 17 22 17 32 a17 17 0 1 1 -34 0 c0-10 5-17 17-32Z" fill="#ff8a2a"/>
      <path d="M52 92 L14 158 M148 92 L186 158" stroke="${dark}" stroke-width="30" stroke-linecap="round"/>
      <path d="M72 180 v28 M128 180 v28" stroke="${dark}" stroke-width="26" stroke-linecap="round"/>`,
    titan: `<path d="M100 6 a13 13 0 1 1 .1 0" fill="none" stroke="#ffd97a" stroke-width="8"/>
      <rect x="88" y="24" width="24" height="16" rx="5" fill="#6b4a14"/>
      <path d="M46 172 C46 92 66 42 100 42 C134 42 154 92 154 172 L168 194 H32Z" fill="#4a3208"/>
      <path d="M58 172 C58 100 74 56 100 56 C126 56 142 100 142 172Z" fill="#8a641c"/>
      <path d="M58 150 h84 M62 120 h76" stroke="#5c400c" stroke-width="7"/>
      <path d="M104 56 L94 104 L114 134 L98 172" stroke="#ffd97a" stroke-width="5" fill="none"/>
      <circle cx="80" cy="92" r="10" fill="#ffb02e"/><circle cx="122" cy="92" r="10" fill="#ffb02e"/>
      <circle cx="80" cy="92" r="4.5" fill="#2c1600"/><circle cx="122" cy="92" r="4.5" fill="#2c1600"/>
      <path d="M64 74 l24 8 M138 74 l-24 8" stroke="#3a2806" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="100" cy="138" rx="22" ry="13" fill="#1c0d02"/>
      <path d="M84 138 h32" stroke="#ffb02e" stroke-width="6"/>
      <circle cx="100" cy="206" r="15" fill="#6b4a14" stroke="#ffd97a" stroke-width="5"/>
      <path d="M48 116 L10 168 M152 116 L190 168" stroke="#4a3208" stroke-width="24" stroke-linecap="round"/>
      <circle cx="8" cy="172" r="15" fill="#6b4a14"/><circle cx="192" cy="172" r="15" fill="#6b4a14"/>`,
  };
  const inner = shapes[shape] || shapes.wisp;
  return `<svg viewBox="0 0 200 220" ${boss ? 'width="330"' : ''} aria-hidden="true">${inner}</svg>`;
}

export function sceneBg(glowX = 120) {
  return `<div class="scene-bg">
    <div class="glow" style="left:${glowX}px;top:60px"></div>
    <div class="arch" style="left:70px"></div>
    <div class="arch" style="left:520px;height:580px"></div>
    <div class="arch" style="right:60px"></div>
    <div class="gear" style="width:300px;height:300px;right:120px;top:-90px"></div>
    <div class="gear" style="width:190px;height:190px;left:330px;top:-60px"></div>
    <div class="water"></div>
  </div>`;
}

export function statusChips(status, isPlayer = false) {
  const chips = [];
  if (status.ember) chips.push(`<span class="status-chip st-ember">EMBER ${status.ember}</span>`);
  if (status.vuln) chips.push(`<span class="status-chip st-vuln">VULNERABLE ${status.vuln}</span>`);
  if (status.weak) chips.push(`<span class="status-chip st-weak">WEAK ${status.weak}</span>`);
  if (status.str) chips.push(`<span class="status-chip st-str">STRENGTH +${status.str}</span>`);
  if (isPlayer && status.dex) chips.push(`<span class="status-chip st-dex">DEXTERITY +${status.dex}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

export function topBarHtml(run, muted) {
  if (!run) {
    return `<span class="brand">LANTERNFALL</span><span class="spacer"></span>
      <span class="stat"><span class="lab">A ROGUELIKE DECKBUILDER</span></span>`;
  }
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic-chip" title="${r.name}: ${r.text}">${iconSvg(r.art)}</span>`;
  }).join('');
  return `<span class="brand">LANTERNFALL</span>
    <span class="stat"><span class="lab">HP</span><span class="hp-num">${run.hp}/${run.maxHp}</span></span>
    <span class="stat"><span class="lab">GOLD</span><span class="gold-num">${run.gold}</span></span>
    <span class="stat"><span class="lab">FLOOR</span>${Math.min(run.floor + 1, 10)}/10</span>
    <span class="stat"><span class="lab">DECK</span><span class="deck-num">${run.deck.length} cards</span></span>
    <span class="relic-row">${relics}</span>
    <span class="spacer"></span>
    <button class="bar-btn" data-action="view-deck">Deck</button>
    <button class="bar-btn" data-action="toggle-mute">${muted ? 'Sound: OFF' : 'Sound: ON'}</button>`;
}

export function titleHtml(seed) {
  return `${sceneBg(90)}
  <div class="title-wrap">
    <div class="title-sub">The tower drowned. The bell went silent. One lantern still burns.</div>
    <h1>LANTERNFALL</h1>
    <p class="title-story">You are <b>Wren, keeper of the last lantern</b>. Descend ten flooded floors of the
      clocktower, build a deck of sparks and bell-tones, read each creature's intent before it strikes,
      and relight the Heart Bell — or go dark trying. Every run deals a different road.</p>
    <div class="howto">
      <div class="tip panel"><b>1. Choose your road</b>Pick rooms on the branching map: fights, elites for relics, rests, shops, mysteries — the boss waits at the end.</div>
      <div class="tip panel"><b>2. Read the intent</b>Enemies telegraph ATTACK, BLOCK, BUFF or HEX above their heads. Block the big hits, punish the rest.</div>
      <div class="tip panel"><b>3. Build the deck</b>Win cards after fights, stack Ember, exhaust for payoffs, turn Block into bell-damage. Keys 1-9 play, E ends turn.</div>
    </div>
    <button class="big-btn" data-action="start-run">Begin the Descent</button>
    <div class="seed-line">Run seed ${seed} &middot; add ?seed=anything for a reproducible tower</div>
  </div>`;
}

function intentHtml(enemy) {
  if (enemy.hp <= 0) return '';
  const s = intentSummary(enemy);
  const icon = s.kind === 'attack' ? 'swords' : s.kind === 'block' ? 'shield' : s.kind === 'buff' ? 'flame' : 'smoke';
  return `<div class="intent ${s.kind}" title="${s.label}">${iconSvg(icon)}${s.text}</div>`;
}

export function combatHtml(run, ui) {
  const combat = run.combat;
  const enemies = combat.enemies;
  const slots = enemies.length === 1 ? [880] : enemies.length === 2 ? [700, 990] : [610, 850, 1090];
  const enemyHtml = enemies.map((enemy, i) => {
    const targetable = ui.selectedUid && enemy.hp > 0;
    return `<div class="fighter enemy ${enemy.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''} ${ui.hitUid === enemy.uid ? 'hit' : ''}"
        style="left:${slots[i] - 125}px" data-action="target-enemy" data-uid="${enemy.uid}">
      ${intentHtml(enemy)}
      <div class="figure">${figureSvg(enemy.shape, enemy.hue, enemy.boss)}</div>
      <div class="nameplate">
        <div class="fname">${enemy.name}${enemy.elite ? ' (ELITE)' : ''}${enemy.boss ? ' (BOSS)' : ''}</div>
        <div class="hpbar"><div class="fill" style="width:${Math.max(0, enemy.hp / enemy.maxHp * 100)}%"></div>
          <div class="hptext">${enemy.hp} / ${enemy.maxHp} HP</div></div>
        ${enemy.block > 0 ? `<span class="block-chip">${iconSvg('shield')} BLOCK ${enemy.block}</span>` : ''}
        ${statusChips(enemy.status)}
      </div>
    </div>`;
  }).join('');
  const handHtml = combat.hand.map((instance, i) => {
    const v = cardValues(instance);
    return cardHtml(instance, {
      action: 'play-card', keyHint: i + 1,
      playable: v.cost <= combat.energy, unaffordable: v.cost > combat.energy,
      selected: ui.selectedUid === instance.uid,
    });
  }).join('');
  const powers = Object.keys(combat.powers).length
    ? `<div class="status-row">${Object.entries(combat.powers).map(([k, val]) =>
        `<span class="status-chip st-str">${k.replace(/([A-Z])/g, ' $1').toUpperCase()} ${val}</span>`).join('')}</div>`
    : '';
  return `<div class="combat">${sceneBg(40)}
    <div class="arena">
      <div class="combat-log">${combat.log.slice(-4).join('<br>')}</div>
      <div class="turn-banner">${combat.kind === 'boss' ? 'THE HEART BELL CHAMBER' : combat.kind === 'elite' ? 'ELITE ENCOUNTER' : `FLOOR ${combat.floor + 1}`} &middot; TURN ${combat.turn}</div>
      <div class="fighter ${ui.hitUid === 'player' ? 'hit' : ''}" style="left:120px">
        <div class="figure">${figureSvg('keeper', 210)}</div>
        <div class="nameplate">
          <div class="fname">Wren, Lantern Keeper</div>
          <div class="hpbar"><div class="fill player" style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></div>
            <div class="hptext">${run.hp} / ${run.maxHp} HP</div></div>
          ${combat.playerBlock > 0 ? `<span class="block-chip">${iconSvg('shield')} BLOCK ${combat.playerBlock}</span>` : ''}
          ${statusChips(combat.playerStatus, true)}${powers}
        </div>
      </div>
      ${enemyHtml}
    </div>
    ${ui.selectedUid ? '<div class="target-hint">Choose a target (click an enemy, Esc to cancel)</div>' : ''}
    <div class="hand-zone">
      <div class="energy-orb"><div><div class="e-num">${combat.energy}/${combat.maxEnergy}</div>
        <div class="e-lab">ENERGY</div></div></div>
      <div class="pile draw"><div class="stack">${combat.drawPile.length}</div><div class="p-lab">DRAW PILE</div></div>
      <div class="hand">${handHtml}</div>
      <div class="pile discard"><div class="stack">${combat.discardPile.length}</div><div class="p-lab">DISCARD</div></div>
      <button class="end-turn" data-action="end-turn">END<br>TURN<small>press E</small></button>
    </div>
  </div>`;
}

export function mapHtml(run, reachable) {
  const boardW = 1212;
  const boardH = 612;
  const pos = new Map();
  for (const col of run.map.columns) for (const node of col) pos.set(node.id, nodePosition(node, boardW, boardH));
  let edges = '';
  for (const col of run.map.columns) for (const node of col) {
    for (const nextId of node.next) {
      const a = pos.get(node.id);
      const b = pos.get(nextId);
      const lit = node.done && reachable.includes(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${lit ? '#ffd97a' : 'rgba(140,180,220,.4)'}" stroke-width="${lit ? 5 : 3}"
        stroke-dasharray="${lit ? '' : '7 7'}"/>`;
    }
  }
  const nodes = run.map.columns.flat().map((node) => {
    const p = pos.get(node.id);
    const info = NODE_INFO[node.type];
    const state = node.done ? 'done' : reachable.includes(node.id) ? 'reachable'
      : run.currentNodeId === node.id ? 'current' : 'locked';
    return `<button class="map-node ${node.type} ${state}" style="left:${p.x}px;top:${p.y - 52}px"
        ${state === 'reachable' ? `data-action="enter-node" data-uid="${node.id}"` : 'disabled'}>
      <span class="disc">${iconSvg(info.icon)}</span>
      <span class="nlab">${info.label}</span>
      <span class="nsub">${node.done ? 'CLEARED' : info.sub}</span>
    </button>`;
  }).join('');
  return `<div class="map-wrap">${sceneBg(500)}
    <div class="map-title"><h2>The Flooded Clocktower</h2>
      <span class="hint">Choose the next room — the road only goes down, to the Heart Bell.</span></div>
    <div class="map-board">
      <svg class="edges" viewBox="0 0 ${boardW} ${boardH}" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
      ${run.map.columns.map((col, i) => {
        const p = pos.get(col[0].id);
        return `<span class="floor-tag" style="left:${p.x}px">${i < 9 ? `FLOOR ${i + 1}` : 'THE BELL'}</span>`;
      }).join('')}
    </div>
  </div>`;
}

export function rewardHtml(run, reward) {
  const cards = reward.cards.map((instance) =>
    `<div>${cardHtml(instance, { big: true, action: 'take-reward' })}</div>`).join('');
  const relic = reward.relicId ? RELIC_BY_ID[reward.relicId] : null;
  return `<div class="choice-wrap">${sceneBg(430)}
    <h2>${reward.title}</h2>
    <div class="choice-sub">Spoils: <b>+${reward.gold} gold</b>${reward.healed ? ` &middot; lantern warmth healed <b>${reward.healed} HP</b>` : ''}
      &middot; Choose <b>1 card</b> to add to your deck (${run.deck.length} cards)</div>
    ${relic ? `<div class="loot-banner panel"><span class="relic-chip">${iconSvg(relic.art)}</span>
      <span>Relic gained: <b>${relic.name}</b> — ${relic.text}</span></div>` : ''}
    <div class="card-row">${cards}</div>
    <div style="margin-top:26px"><button class="ghost-btn" data-action="skip-reward">Skip — keep the deck lean</button></div>
  </div>`;
}

export function shopHtml(run, shop) {
  const cards = shop.cards.map((item) => {
    const afford = run.gold >= item.price && !item.sold;
    return `<div>${cardHtml(item.instance, { big: true, action: item.sold ? '' : 'buy-card', unaffordable: !afford })}
      <div class="price-tag ${afford ? '' : 'cant'}">${item.sold ? 'SOLD' : `${item.price} gold`}</div></div>`;
  }).join('');
  const relic = shop.relicId ? RELIC_BY_ID[shop.relicId] : null;
  return `<div class="choice-wrap">${sceneBg(430)}
    <h2>The Drowned Peddler</h2>
    <div class="choice-sub">You carry <b>${run.gold} gold</b>. "Sparks for coin, keeper. No refunds below the waterline."</div>
    <div class="card-row">${cards}</div>
    <div class="option-row" style="margin-top:20px">
      ${relic ? `<button class="option-card panel" data-action="buy-relic" ${shop.relicSold || run.gold < shop.relicPrice ? 'disabled' : ''}>
        <div class="o-icon">${iconSvg(relic.art, '#ffd97a')}</div><h3>${relic.name}</h3>
        <p>${relic.text}</p><div class="price-tag">${shop.relicSold ? 'SOLD' : `${shop.relicPrice} gold`}</div></button>` : ''}
      <button class="option-card panel" data-action="buy-heal" ${shop.healed || run.gold < 45 ? 'disabled' : ''}>
        <div class="o-icon">${iconSvg('heart', '#ff9db0')}</div><h3>Hot Broth</h3>
        <p>Heal 18 HP, right here at the stall.</p><div class="price-tag">${shop.healed ? 'SOLD' : '45 gold'}</div></button>
      <button class="option-card panel" data-action="buy-remove" ${shop.removed || run.gold < 60 ? 'disabled' : ''}>
        <div class="o-icon">${iconSvg('smoke', '#c9b8ff')}</div><h3>Forget a Card</h3>
        <p>Remove one card from your deck for good.</p><div class="price-tag">${shop.removed ? 'DONE' : '60 gold'}</div></button>
    </div>
    <div style="margin-top:20px"><button class="big-btn" data-action="leave-room">Leave the Shop</button></div>
  </div>`;
}

export function restHtml(run) {
  const healAmt = Math.round(run.maxHp * 0.4 * (run.relics.includes('moon-moth') ? 1.5 : 1));
  return `<div class="choice-wrap">${sceneBg(430)}
    <h2>A Dry Landing</h2>
    <div class="choice-sub">For once, the steps are above water. Your lantern steadies. <b>HP ${run.hp}/${run.maxHp}</b></div>
    <div class="option-row">
      <button class="option-card panel" data-action="rest-heal">
        <div class="o-icon">${iconSvg('campfire', '#ffb37a')}</div><h3>Rest</h3>
        <p>Sleep beside the lantern and heal <b>${healAmt} HP</b> (40% of max${run.relics.includes('moon-moth') ? ', Moon Moth bonus included' : ''}).</p></button>
      <button class="option-card panel" data-action="rest-upgrade">
        <div class="o-icon">${iconSvg('gear', '#8fd0ff')}</div><h3>Tinker</h3>
        <p>Upgrade one card in your deck — bigger numbers, same cost. ${run.relics.includes('moon-moth') ? 'Moon Moth also heals 10 HP.' : ''}</p></button>
    </div>
  </div>`;
}

export function eventHtml(event) {
  const options = event.options.map((opt, i) => `
    <button class="option-card panel" data-action="event-choice" data-uid="${i}">
      <div class="o-icon">${iconSvg(opt.icon, '#e2ccff')}</div><h3>${opt.title}</h3><p>${opt.text}</p>
    </button>`).join('');
  return `<div class="choice-wrap">${sceneBg(430)}
    <h2>${event.title}</h2>
    <div class="choice-sub" style="max-width:900px">${event.body}</div>
    <div class="option-row">${options}</div>
  </div>`;
}

export function treasureHtml(run, relicId, gold) {
  const relic = RELIC_BY_ID[relicId];
  return `<div class="choice-wrap">${sceneBg(430)}
    <h2>A Sunken Strongbox</h2>
    <div class="choice-sub">The lock gives with a sigh of bubbles.</div>
    <div class="loot-banner panel"><span class="relic-chip">${iconSvg(relic.art)}</span>
      <span><b>${relic.name}</b> — ${relic.text}<br>And <b>+${gold} gold</b> in old bell-coins.</span></div>
    <button class="big-btn" data-action="leave-room">Take It and Descend</button>
  </div>`;
}

export function endHtml(run, won) {
  const stats = [
    [`${run.stats.fightsWon}`, 'FIGHTS WON'],
    [`${run.deck.length}`, 'CARDS IN DECK'],
    [`${run.relics.length}`, 'RELICS HELD'],
    [`${run.stats.goldEarned}`, 'GOLD EARNED'],
    [`${run.stats.turns}`, 'TURNS FOUGHT'],
  ].map(([v, k]) => `<div class="stat-box panel"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
  return `<div class="choice-wrap">${sceneBg(430)}
    <h2 style="font-size:64px">${won ? 'THE HEART BELL RINGS' : 'THE LANTERN GOES DARK'}</h2>
    <div class="choice-sub" style="max-width:920px;font-size:23px">${won
      ? 'Dawn pours down the flooded shaft as the great bell speaks for the first time in a hundred years. The water begins, slowly, to fall. Wren hangs the lantern high — and climbs toward the light.'
      : `The water closes over floor ${Math.min(run.floor + 1, 10)}. Somewhere above, another keeper is already trimming a wick. The tower keeps what it drowns — but every descent teaches the next.`}</div>
    <div class="stats-row">${stats}</div>
    <button class="big-btn" data-action="restart-run">${won ? 'Descend Again (New Run)' : 'Light a New Lantern'}</button>
    <div class="seed-line" style="margin-top:16px">Seed ${run.seed} &middot; final HP ${run.hp}/${run.maxHp} &middot; ${run.gold} gold unspent</div>
  </div>`;
}

export function deckOverlayHtml(run, mode) {
  const sorted = run.deck.slice().sort((a, b) =>
    CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
  const cards = sorted.map((instance) => cardHtml(instance, {
    action: mode === 'view' ? '' : 'deck-pick',
  })).join('');
  const title = mode === 'upgrade' ? 'Choose a Card to Upgrade'
    : mode === 'remove' ? 'Choose a Card to Remove' : `Your Deck (${run.deck.length} cards)`;
  const sub = mode === 'upgrade' ? 'Upgraded cards keep their cost and hit harder.'
    : mode === 'remove' ? 'A leaner deck draws its best cards more often.'
    : 'Starter cards, rewards and shop finds — the whole plan.';
  return `<h2>${title}</h2><div class="ov-sub">${sub}</div>
    <div class="deck-grid">${cards}</div>
    <button class="ghost-btn" data-action="close-overlay" style="margin-top:14px">${mode === 'view' ? 'Close' : 'Cancel'}</button>`;
}
