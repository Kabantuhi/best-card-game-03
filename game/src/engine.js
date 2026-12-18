// Duel engine: 3 lanes, energy, counter-wheel suits, weather, combos,
// a rival AI that reads your hand, campaign keepers and relic drafts.
import { CARDS, COMBOS, KEEPERS, RELICS, WEATHERS, suitById } from './data.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (arr, rng) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function newGame(seed = 7) {
  return {
    seed, rng: makeRng(seed), screen: 'title', mode: 'campaign',
    keeperIndex: 0, relics: [], draft: [], collectionSuit: 'SUAR',
    duel: null, stats: { turns: 0, played: 0, biggestCombo: 0, damage: 0, counters: 0, wins: 0 },
    message: '', muted: false, time: 0,
  };
}

function buildDeck(rng, favouredSuit, strength) {
  // 30-card deck drawn from the 60-card catalogue, weighted to a suit.
  const pool = CARDS.filter(c => c.rank <= 6 + strength * 2);
  const fav = pool.filter(c => c.suit === favouredSuit);
  const rest = pool.filter(c => c.suit !== favouredSuit);
  return shuffle([...shuffle(fav, rng).slice(0, 12), ...shuffle(rest, rng).slice(0, 18)], rng)
    .map(c => ({ ...c, hp: c.guard + 3, uid: Math.floor(rng() * 1e9) }));
}

export function startDuel(g, mode) {
  g.mode = mode;
  const keeper = mode === 'quick' ? KEEPERS[3] : KEEPERS[g.keeperIndex];
  const rng = g.rng;
  const relicFx = id => g.relics.some(r => r.fx[id]);
  const d = {
    keeper, turn: 1, weatherIndex: Math.floor(rng() * WEATHERS.length),
    playerLife: 30 + g.relics.reduce((s, r) => s + (r.fx.life || 0), 0),
    foeLife: keeper.life, energy: 5, maxEnergy: 5,
    hand: [], foeHand: [], deck: buildDeck(rng, 'SUAR', 2),
    foeDeck: buildDeck(rng, keeper.suit, keeper.skill),
    lanes: [null, null, null], foeLanes: [null, null, null],
    discard: [], foeDiscard: [], selected: -1, playedSuits: [],
    log: [`${keeper.name}: “${keeper.line}”`], combo: null, comboCount: 0,
    over: false, won: false, freeFirstUsed: false, hint: null,
  };
  for (let i = 0; i < 7; i++) drawCard(d, 'player');
  for (let i = 0; i < 7; i++) drawCard(d, 'foe');
  if (relicFx('energy')) { d.maxEnergy += 1; d.energy += 1; }
  g.duel = d; g.screen = 'duel';
  foeTurn(g); // the keeper opens: its cards are already on the water
  d.hint = bestPlay(g);
  return d;
}

export function drawCard(d, who) {
  const deck = who === 'player' ? d.deck : d.foeDeck;
  const hand = who === 'player' ? d.hand : d.foeHand;
  if (deck.length && hand.length < 9) hand.push(deck.pop());
}

export function effectivePower(g, card, owner) {
  const d = g.duel; let p = card.power;
  const w = WEATHERS[d.weatherIndex];
  if (w.suit === card.suit) p += 2 + (owner === 'player' && g.relics.some(r => r.fx.weather) ? 1 : 0);
  if (owner === 'player') {
    for (const r of g.relics) if (r.fx.suitPower === card.suit) p += 1;
    if (g.relics.some(r => r.fx.behind) && d.playerLife < d.foeLife) p += 1;
  }
  return p;
}
export const counters = (a, b) => suitById(a.suit).beats === b.suit;

function clash(g, lane, attackerOwner) {
  const d = g.duel;
  const atk = attackerOwner === 'player' ? d.lanes[lane] : d.foeLanes[lane];
  const def = attackerOwner === 'player' ? d.foeLanes[lane] : d.lanes[lane];
  if (!atk || !def) return;
  let dmg = effectivePower(g, atk, attackerOwner);
  if (counters(atk, def)) { dmg += 3; if (attackerOwner === 'player') g.stats.counters++; d.log.push(`Counter! ${atk.name} beats ${def.suit} (+3).`); }
  if (def.ability === 'Ward' && !def.wardUsed) { def.wardUsed = true; dmg = 0; d.log.push(`${def.name}'s Ward blocks the hit.`); }
  def.hp -= dmg;
  if (attackerOwner === 'player') g.stats.damage += dmg;
  if (def.hp <= 0) {
    d.log.push(`${def.name} sinks in lane ${lane + 1}.`);
    (attackerOwner === 'player' ? d.foeDiscard : d.discard).push(def);
    if (attackerOwner === 'player') d.foeLanes[lane] = null; else d.lanes[lane] = null;
  }
}

function applyAbility(g, card, owner) {
  const d = g.duel;
  const mine = owner === 'player';
  switch (card.ability) {
    case 'Mend': if (mine) d.playerLife = Math.min(60, d.playerLife + 2); else d.foeLife += 2; break;
    case 'Draw': drawCard(d, owner); break;
    case 'Surge': if (mine) d.energy += 1; break;
    case 'Spark': if (mine) d.foeLife -= 1; else d.playerLife -= 1; break;
  }
}

function checkCombo(g, card) {
  const d = g.duel;
  d.playedSuits.push(card.suit);
  const last3 = d.playedSuits.slice(-3);
  let name = null;
  if (last3.length === 3 && new Set(last3).size === 1) name = 'Triple Current';
  else if (last3.length === 3 && new Set(last3).size === 3) name = 'Rainbow Reef';
  else if (d.playedSuits.length >= 2 && d.playedSuits.at(-1) === d.playedSuits.at(-2)) name = 'Twin Tide';
  else if (new Set(d.playedSuits).size === 5) name = 'Five Suits';
  if (name) {
    d.comboCount++; d.combo = name;
    const bonus = 2 + (g.relics.some(r => r.fx.combo) ? 1 : 0);
    d.foeLife -= bonus; g.stats.damage += bonus;
    g.stats.biggestCombo = Math.max(g.stats.biggestCombo, d.comboCount);
    d.log.push(`COMBO ${name}! Keeper takes ${bonus}.`);
  }
}

export function playCard(g, handIndex, lane) {
  const d = g.duel;
  if (!d || d.over || lane < 0 || lane > 2 || d.lanes[lane]) return false;
  const card = d.hand[handIndex];
  if (!card) return false;
  const free = g.relics.some(r => r.fx.freeFirst) && !d.freeFirstUsed;
  const cost = free ? 0 : card.cost;
  if (cost > d.energy) { g.message = 'Not enough energy for that card.'; return false; }
  d.energy -= cost; if (free) d.freeFirstUsed = true;
  d.hand.splice(handIndex, 1);
  card.hp = card.guard + 3 + g.relics.reduce((s, r) => s + (r.fx.guard || 0), 0);
  d.lanes[lane] = card; d.selected = -1; g.stats.played++;
  d.log.push(`You play ${card.name} (${card.suit} ${card.power}/${card.guard}) to lane ${lane + 1}.`);
  applyAbility(g, card, 'player');
  checkCombo(g, card);
  if (d.foeLanes[lane]) clash(g, lane, 'player');
  checkEnd(g);
  d.hint = bestPlay(g);
  return true;
}

// The rival reads your hand and board: it prefers cards that counter the
// suits you are holding and the lane where you look strongest.
export function foeTurn(g) {
  const d = g.duel;
  let energy = 5 + d.keeper.skill;
  const yourSuits = [...d.hand.map(c => c.suit), ...d.lanes.filter(Boolean).map(c => c.suit)];
  const scored = d.foeHand.map((card, i) => {
    let score = card.power + card.guard * 0.5 - card.cost;
    for (const s of yourSuits) if (suitById(card.suit).beats === s) score += 1.6;
    if (card.suit === d.keeper.suit) score += 1;
    return { card, i, score };
  }).sort((a, b) => b.score - a.score);
  for (const { card } of scored) {
    if (card.cost > energy) continue;
    // pick the lane: counter your card there, else emptiest threat
    let lane = -1, best = -1;
    for (let l = 0; l < 3; l++) {
      if (d.foeLanes[l]) continue;
      let s = g.rng();
      if (d.lanes[l] && counters(card, d.lanes[l])) s += 5;
      if (d.lanes[l]) s += effectivePower(g, d.lanes[l], 'player') * 0.3;
      if (s > best) { best = s; lane = l; }
    }
    if (lane < 0) break;
    energy -= card.cost;
    d.foeHand.splice(d.foeHand.indexOf(card), 1);
    card.hp = card.guard + 3;
    d.foeLanes[lane] = card;
    d.log.push(`${d.keeper.name.split(' ')[0]} plays ${card.name} to lane ${lane + 1} — reading your ${yourSuits[0] || 'hand'}.`);
    applyAbility(g, card, 'foe');
    if (d.lanes[lane]) clash(g, lane, 'foe');
    if (checkEnd(g)) return;
  }
}

export function endTurn(g) {
  const d = g.duel;
  if (!d || d.over) return;
  // Unopposed cards strike the keeper; opposed lanes clash again.
  for (let l = 0; l < 3; l++) {
    if (d.foeLanes[l] && !d.lanes[l]) {
      const dmg = effectivePower(g, d.foeLanes[l], 'foe');
      d.playerLife -= dmg;
      if (g.relics.some(r => r.fx.reflect)) d.foeLife -= 1;
      d.log.push(`${d.foeLanes[l].name} strikes you for ${dmg}.`);
    } else if (d.foeLanes[l] && d.lanes[l]) clash(g, l, 'foe');
    if (checkEnd(g)) return;
    if (d.lanes[l] && !d.foeLanes[l]) {
      const dmg = effectivePower(g, d.lanes[l], 'player');
      d.foeLife -= dmg; g.stats.damage += dmg;
      d.log.push(`${d.lanes[l].name} strikes the keeper for ${dmg}.`);
    } else if (d.lanes[l] && d.foeLanes[l]) clash(g, l, 'player');
    if (checkEnd(g)) return;
  }
  foeTurn(g);
  if (checkEnd(g)) return;
  d.turn++; g.stats.turns++;
  if (d.turn % 3 === 1) {
    d.weatherIndex = (d.weatherIndex + 1) % WEATHERS.length;
    d.log.push(`Weather turns: ${WEATHERS[d.weatherIndex].name} — ${WEATHERS[d.weatherIndex].text}.`);
  }
  d.maxEnergy = Math.min(9, d.maxEnergy + (d.turn % 2 === 0 ? 1 : 0));
  d.energy = d.maxEnergy; d.freeFirstUsed = false;
  if (g.relics.some(r => r.fx.regen)) d.playerLife = Math.min(60, d.playerLife + 2);
  drawCard(d, 'player'); drawCard(d, 'foe');
  if (g.relics.some(r => r.fx.draw)) drawCard(d, 'player');
  d.hint = bestPlay(g);
}

// Hint search: scores every legal play (power, counter, combo, lethal).
export function bestPlay(g) {
  const d = g.duel;
  if (!d || d.over) return null;
  let best = null;
  d.hand.forEach((card, i) => {
    if (card.cost > d.energy) return;
    for (let lane = 0; lane < 3; lane++) {
      if (d.lanes[lane]) continue;
      let score = effectivePower(g, card, 'player') * 2 + card.guard - card.cost;
      const foe = d.foeLanes[lane];
      if (foe && counters(card, foe)) score += 8;
      if (foe && effectivePower(g, card, 'player') + (counters(card, foe) ? 3 : 0) >= foe.hp) score += 6;
      if (!foe) score += effectivePower(g, card, 'player');
      if (d.playedSuits.at(-1) === card.suit) score += 4;
      if (!best || score > best.score) best = { handIndex: i, lane, score, card };
    }
  });
  return best;
}

export function checkEnd(g) {
  const d = g.duel;
  if (!d || d.over) return d?.over;
  if (d.playerLife <= 0 && g.relics.some(r => r.fx.lastStand) && !d.lastStandUsed) {
    d.lastStandUsed = true; d.playerLife = 1;
    d.log.push('The Last Lantern flares — you survive at 1 life!');
    return false;
  }
  if (d.foeLife <= 0 || d.playerLife <= 0) {
    d.over = true; d.won = d.foeLife <= 0 && d.playerLife > 0;
    if (d.won) g.stats.wins++;
    g.screen = 'end';
    return true;
  }
  return false;
}

export function offerDraft(g) {
  const owned = new Set(g.relics.map(r => r.name));
  const pool = RELICS.filter(r => !owned.has(r.name));
  g.draft = shuffle(pool, g.rng).slice(0, 3);
  g.screen = 'campaign';
}
export { COMBOS, KEEPERS, RELICS, WEATHERS };
