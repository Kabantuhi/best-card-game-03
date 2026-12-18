// ARUS KARTU entry: input (mouse + keyboard), WebAudio synth, shot staging.
import { RELICS } from './data.js';
import { endTurn, newGame, offerDraft, playCard, startDuel } from './engine.js';
import { BUTTONS, H, W, render } from './render.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const g = newGame(seed);
let audio = null;

function beep(freq, dur = 0.12, type = 'sine', gain = 0.06) {
  if (g.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), gn = audio.createGain();
    o.type = type; o.frequency.value = freq;
    gn.gain.setValueAtTime(gain, audio.currentTime);
    gn.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(gn).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is optional */ }
}
const jingle = notes => notes.forEach((n, i) => setTimeout(() => beep(n, 0.16, 'triangle', 0.07), i * 110));

function announce(s) { status.textContent = s; g.message = s; }

function act(id) {
  if (id.startsWith('mode:')) {
    const mode = id.slice(5); beep(660);
    if (mode === 'collection') { g.screen = 'collection'; return; }
    if (mode === 'campaign') { g.screen = 'campaign'; g.draft = []; return; }
    if (mode === 'daily') { const d = new Date(); g.rng = newGame(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()).rng; }
    startDuel(g, mode); announce('Duel started. Click a card, then a lane.');
  } else if (id.startsWith('hand:')) {
    const i = Number(id.slice(5));
    g.duel.selected = g.duel.selected === i ? -1 : i; beep(520, 0.07);
    if (g.duel.selected >= 0) announce(`${g.duel.hand[i].name} selected — click a lane.`);
  } else if (id.startsWith('lane:')) {
    const lane = Number(id.slice(5));
    if (g.duel.selected < 0) { announce('Pick a card from your hand first.'); return; }
    if (playCard(g, g.duel.selected, lane)) { beep(880, 0.14, 'triangle'); g.message = ''; }
  } else if (id === 'endturn') {
    beep(392, 0.15, 'triangle'); endTurn(g);
    if (g.screen === 'end') jingle(g.duel.won ? [523, 659, 784, 1046] : [392, 330, 262]);
    else announce(`Turn ${g.duel.turn}. Your move.`);
  } else if (id === 'nextduel') {
    if (g.keeperIndex >= 6) { g.screen = 'title'; return; }
    beep(660); startDuel(g, 'campaign');
  } else if (id === 'draft') {
    g.keeperIndex = Math.min(5, g.keeperIndex + 1); offerDraft(g); beep(784);
  } else if (id.startsWith('relic:')) {
    const r = g.draft[Number(id.slice(6))];
    if (r) { g.relics.push(r); g.draft = []; jingle([659, 880]); announce(`Relic drafted: ${r.name}.`); }
  } else if (id === 'retry') { startDuel(g, g.mode); }
  else if (id === 'collection') { g.screen = 'collection'; }
  else if (id.startsWith('suit:')) { g.collectionSuit = id.slice(5); beep(587, 0.07); }
  else if (id === 'title') { g.screen = 'title'; }
}

canvas.addEventListener('pointerdown', e => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width), y = (e.clientY - r.top) * (H / r.height);
  const b = [...BUTTONS].reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (b) act(b.id);
});
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'm') { g.muted = !g.muted; return; }
  if (g.screen === 'duel') {
    if (k >= '1' && k <= '7') act('hand:' + (Number(k) - 1));
    else if (k === 'q') act('lane:0');
    else if (k === 'w') act('lane:1');
    else if (k === 'e') act('lane:2');
    else if (k === ' ') { e.preventDefault(); act('endturn'); }
  } else if (k === 'escape') g.screen = 'title';
});

// Deterministic screenshot staging through the real logic (?shot=&seed=).
function stageShot(name) {
  if (name === 'duel') {
    g.relics = [RELICS[0], RELICS[1]];
    startDuel(g, 'campaign');
    const d = g.duel;
    d.turn = 6; d.energy = 6; d.maxEnergy = 7; d.playerLife = 23; d.foeLife = 19;
    d.weatherIndex = 0; d.combo = 'Rainbow Reef'; d.comboCount = 3;
    // put real cards on the board from both decks
    d.lanes[0] = d.deck.pop(); d.foeLanes[0] = d.foeDeck.pop();
    d.lanes[1] = d.deck.pop();
    d.foeLanes[2] = d.foeDeck.pop();
    d.discard.push(d.deck.pop(), d.deck.pop());
    d.foeDiscard.push(d.foeDeck.pop());
    d.selected = 1;
    d.log = [
      'Nara the Net-Mender: “My reef remembers every boat.”',
      'Weather turns: Crimson Dawn — Suar cards +2 power.',
      'Counter! Crimson Lens beats KABUT (+3).',
      'COMBO Rainbow Reef! Keeper takes 2.',
      'Nara plays Reef Gardener to lane 3 — reading your SUAR cards.',
      'Ember Keeper strikes the keeper for 5.',
      'Your hint search found a counter in lane 1.',
    ];
    import('./engine.js').then(m => { d.hint = m.bestPlay(g); });
  } else if (name === 'campaign') {
    g.keeperIndex = 2; g.stats.wins = 2; g.stats.biggestCombo = 3;
    g.relics = [RELICS[0], RELICS[3]];
    offerDraft(g);
  } else if (name === 'end') {
    g.relics = [RELICS[0], RELICS[1], RELICS[3]];
    startDuel(g, 'campaign');
    const d = g.duel;
    d.turn = 9; d.playerLife = 14; d.foeLife = 0; d.comboCount = 4;
    d.over = true; d.won = true;
    Object.assign(g.stats, { played: 17, damage: 41, counters: 5, biggestCombo: 3, wins: 1 });
    g.screen = 'end';
  }
}
if (params.get('shot')) stageShot(params.get('shot'));

function frame(t) {
  g.time = t;
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * scale + 'px'; canvas.style.height = H * scale + 'px';
  canvas.style.left = (innerWidth - W * scale) / 2 + 'px';
  canvas.style.top = (innerHeight - H * scale) / 2 + 'px';
  canvas.style.position = 'fixed';
  render(ctx, g);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
