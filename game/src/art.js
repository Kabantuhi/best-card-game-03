// Canvas art: sea, lighthouse, suit scenes on every card. No image files.
import { suitById } from './data.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
export function panel(ctx, x, y, w, h, fill = 'rgba(6,24,46,.88)', stroke = '#2e6ea6') {
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
}
export function text(ctx, s, x, y, size = 16, color = '#eaf6ff', align = 'left', weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
export function wrap(ctx, s, x, y, maxW, size = 13, color = '#cfe9ff', lh = 16, align = 'left') {
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  const words = String(s).split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { text(ctx, line.trim(), x, yy, size, color, align, 600); line = ''; yy += lh; }
    line += w + ' ';
  }
  if (line.trim()) text(ctx, line.trim(), x, yy, size, color, align, 600);
  return yy + lh;
}

export function seaBackground(ctx, W, H, t = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0a2a52'); sky.addColorStop(.45, '#0d4a73'); sky.addColorStop(.72, '#0a6e8c'); sky.addColorStop(1, '#06304d');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  // stars
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % W, y = (i * 97) % 300, r = (i % 3) * .7 + .8;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  // red dawn sun (flagship red)
  const sun = ctx.createRadialGradient(W - 150, 105, 8, W - 150, 105, 150);
  sun.addColorStop(0, 'rgba(255,90,70,.95)'); sun.addColorStop(.35, 'rgba(255,59,48,.55)'); sun.addColorStop(1, 'rgba(255,59,48,0)');
  ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(W - 150, 105, 150, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff5a47'; ctx.beginPath(); ctx.arc(W - 150, 105, 42, 0, 7); ctx.fill();
  // waves
  for (let row = 0; row < 7; row++) {
    ctx.strokeStyle = `rgba(120,220,255,${.16 + row * .05})`; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = H - 130 + row * 20 + Math.sin(x / 55 + t / 700 + row) * 6;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export function lighthouse(ctx, x, y, s = 1, beam = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (beam) {
    const g = ctx.createLinearGradient(0, -118, 340, -70);
    g.addColorStop(0, 'rgba(255,230,150,.75)'); g.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(350, -150); ctx.lineTo(350, -30); ctx.closePath(); ctx.fill();
    const g2 = ctx.createLinearGradient(0, -118, -340, -70);
    g2.addColorStop(0, 'rgba(255,230,150,.5)'); g2.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(-350, -150); ctx.lineTo(-350, -30); ctx.closePath(); ctx.fill();
  }
  // rock
  ctx.fillStyle = '#12314f'; ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(-30, -34); ctx.lineTo(34, -34); ctx.lineTo(62, 0); ctx.closePath(); ctx.fill();
  // tower stripes red/white
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#f4f7fa' : '#e8231a';
    const wTop = 26 - i * 1.6, wBot = 28 - i * 1.6, yy = -34 - i * 17;
    ctx.beginPath(); ctx.moveTo(-wBot, yy); ctx.lineTo(wBot, yy); ctx.lineTo(wTop, yy - 17); ctx.lineTo(-wTop, yy - 17); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#10283f'; ctx.fillRect(-17, -132, 34, 16);
  ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(0, -124, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8231a'; ctx.beginPath(); ctx.moveTo(-20, -132); ctx.lineTo(0, -150); ctx.lineTo(20, -132); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0b2239'; ctx.fillRect(-6, -52, 12, 18);
  ctx.restore();
}

// One illustrated scene per suit, six poses — every one of the 60 cards drawn.
export function cardArt(ctx, card, x, y, w, h) {
  const suit = suitById(card.suit);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, suit.dark); g.addColorStop(.6, suit.color); g.addColorStop(1, '#0a2a52');
  rr(ctx, x, y, w, h, 8); ctx.fillStyle = g; ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 8); ctx.clip();
  const cx = x + w / 2, pose = card.art;
  // celestial body
  ctx.fillStyle = 'rgba(255,255,255,.92)';
  ctx.beginPath(); ctx.arc(x + w * (0.25 + pose * 0.1), y + h * 0.26, w * 0.13, 0, 7); ctx.fill();
  ctx.fillStyle = suit.light;
  ctx.font = `900 ${Math.round(w * 0.34)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(suit.glyph, cx, y + h * 0.42);
  // sea + waves
  ctx.fillStyle = 'rgba(4,32,58,.75)'; ctx.fillRect(x, y + h * 0.68, w, h * 0.32);
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(1.5, w / 40);
  for (let r = 0; r < 3; r++) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 6) {
      const py = y + h * (0.74 + r * 0.09) + Math.sin(px / 12 + pose + r * 2) * 3;
      px === 0 ? ctx.moveTo(x + px, py) : ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // mini lighthouse silhouette, pose shifts it
  lighthouse(ctx, x + w * (0.22 + pose * 0.11), y + h * 0.72, w / 260, pose % 2 === 0);
  // rank pips
  ctx.fillStyle = '#fff';
  for (let i = 0; i < Math.min(6, Math.ceil(card.rank / 2)); i++) {
    ctx.beginPath(); ctx.arc(x + 10 + i * 11, y + 11, 3.2, 0, 7); ctx.fill();
  }
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = suitById(card.suit);
  ctx.save();
  if (opts.lift) { ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; }
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = opts.dim ? '#9db3c4' : '#fdfbf4'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = opts.selected ? '#ffd60a' : suit.dark;
  ctx.lineWidth = opts.selected ? 5 : 3; ctx.stroke();
  // header: cost orb + name
  ctx.fillStyle = '#e8231a'; ctx.beginPath(); ctx.arc(x + 17, y + 17, 14, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, String(card.cost), x + 17, y + 18, 17, '#fff', 'center', 900);
  const nameSize = w > 120 ? 15 : 12;
  wrap(ctx, card.name, x + 36, y + 11, w - 40, nameSize, '#14273c', nameSize + 1.5);
  const artH = h * (h < 150 ? 0.27 : 0.34);
  cardArt(ctx, card, x + 7, y + 33, w - 14, artH);
  // suit + ability, clear of the badges
  text(ctx, `${suit.glyph} ${card.suit} · ${card.ability.toUpperCase()}`, x + w / 2, y + 45 + artH, w > 110 ? 12 : 9.5, suit.dark, 'center', 900);
  wrap(ctx, card.abilityText, x + w / 2, y + 59 + artH, w - 12, 10, '#44586c', 11.5, 'center');
  // power / guard badges
  const by = y + h - 19;
  ctx.fillStyle = '#e8231a'; rr(ctx, x + 7, by - 13, 52, 26, 8); ctx.fill();
  text(ctx, `⚔ ${opts.power ?? card.power}`, x + 33, by + 1, 16, '#fff', 'center', 900);
  ctx.fillStyle = '#0d4a73'; rr(ctx, x + w - 59, by - 13, 52, 26, 8); ctx.fill();
  text(ctx, `🛡 ${opts.hp ?? card.guard}`, x + w - 33, by + 1, 16, '#fff', 'center', 900);
  if (opts.dim) { rr(ctx, x, y, w, h, 10); ctx.fillStyle = 'rgba(10,30,55,.45)'; ctx.fill(); }
  ctx.restore();
}

export function cardBack(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 9); ctx.fillStyle = '#8f130d'; ctx.fill();
  ctx.strokeStyle = '#ffd9d4'; ctx.lineWidth = 2.5; ctx.stroke();
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 7); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
  lighthouse(ctx, x + w / 2, y + h * 0.82, w / 150, false);
  if (w >= 54) {
    text(ctx, 'ARUS', x + w / 2, y + 16, 12, '#fff', 'center', 900);
    text(ctx, 'KARTU', x + w / 2, y + 31, 12, '#ffd9d4', 'center', 900);
  }
}

export function counterWheel(ctx, cx, cy, r, activeSuit) {
  // SUAR > KABUT > BINTANG > KARANG > OMBAK > SUAR (beats-next ring)
  const order = ['SUAR', 'KABUT', 'BINTANG', 'KARANG', 'OMBAK'];
  order.forEach((id, i) => {
    const a = -Math.PI / 2 + (i / 5) * Math.PI * 2;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    const s = suitById(id);
    ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(x, y, r * 0.34, 0, 7); ctx.fill();
    ctx.strokeStyle = id === activeSuit ? '#ffd60a' : '#fff'; ctx.lineWidth = id === activeSuit ? 4 : 2; ctx.stroke();
    text(ctx, s.glyph, x, y + 1, r * 0.36, '#fff', 'center', 900);
    const a2 = -Math.PI / 2 + ((i + 0.5) / 5) * Math.PI * 2;
    text(ctx, '›', cx + Math.cos(a2) * r, cy + Math.sin(a2) * r, r * 0.4, '#ffe27a', 'center', 900);
  });
}

export function keeperPortrait(ctx, keeper, x, y, w, h) {
  const suit = suitById(keeper.suit);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, suit.dark); g.addColorStop(1, '#07182e');
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = suit.color; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); rr(ctx, x, y, w, h, 12); ctx.clip();
  lighthouse(ctx, x + w * 0.78, y + h * 0.96, h / 190, true);
  // keeper figure: cloak, hat, lantern
  const cx = x + w * 0.38, base = y + h * 0.97;
  ctx.fillStyle = suit.color;
  ctx.beginPath(); ctx.moveTo(cx - w * 0.2, base); ctx.lineTo(cx - w * 0.1, y + h * 0.42);
  ctx.lineTo(cx + w * 0.1, y + h * 0.42); ctx.lineTo(cx + w * 0.2, base); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c79b'; ctx.beginPath(); ctx.arc(cx, y + h * 0.34, w * 0.11, 0, 7); ctx.fill();
  ctx.fillStyle = '#10283f'; ctx.fillRect(cx - w * 0.17, y + h * 0.27, w * 0.34, h * 0.045);
  ctx.fillRect(cx - w * 0.1, y + h * 0.16, w * 0.2, h * 0.12);
  ctx.strokeStyle = '#f2c79b'; ctx.lineWidth = Math.max(4, w * 0.035);
  ctx.beginPath(); ctx.moveTo(cx + w * 0.1, y + h * 0.5); ctx.lineTo(cx + w * 0.3, y + h * 0.62); ctx.stroke();
  ctx.fillStyle = '#ffe27a'; rr(ctx, cx + w * 0.26, y + h * 0.6, w * 0.13, h * 0.16, 4); ctx.fill();
  ctx.strokeStyle = '#10283f'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, suit.glyph, x + w * 0.14, y + h * 0.16, h * 0.22, suit.light, 'center', 900);
  ctx.restore();
}
