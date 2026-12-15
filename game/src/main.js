// main.js — Twinlight game loop and rules. Two panels, one scene drawn twice
// (see scenes.js); click a difference on either panel to mark it on both.
// Beat the clock across three scenes: streaks multiply your score, wrong
// clicks cost five seconds, and three hints per scene pulse a hidden spot.

import { SCENES } from './scenes.js';
import { sfx } from './audio.js';

const cv = document.getElementById('game');
const c = cv.getContext('2d');
const $ = (id) => document.getElementById(id);
const PANEL = { y: 10, w: 600, h: 500, lx: 10, rx: 630 };
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const G = {
  scene: 0, state: 'menu',           // menu | play | pause | win | lose
  found: new Set(), foundAt: new Map(),
  timeLeft: 0, score: 0, sceneScore: 0, streak: 0, bestStreak: 0,
  misses: 0, hints: 3, hintId: null, hintUntil: 0,
  mouse: null, particles: [], ripples: [], shakeUntil: 0, shakePanel: 0,
  lastTickSec: -1, unlocked: 1, stars: [0, 0, 0], startedAt: 0,
};
try {
  const save = JSON.parse(localStorage.getItem('twinlight') || '{}');
  if (save.unlocked) G.unlocked = Math.min(3, save.unlocked);
  if (Array.isArray(save.stars)) G.stars = save.stars;
} catch { /* fresh start */ }

const scene = () => SCENES[G.scene];
const remain = () => scene().diffs.length - G.found.size;
const mult = () => Math.min(4, 1 + Math.floor(G.streak / 3));

function save() {
  try { localStorage.setItem('twinlight', JSON.stringify({ unlocked: G.unlocked, stars: G.stars })); } catch { /* private mode */ }
}

function startScene(i, keepScore = false) {
  G.scene = i;
  G.found = new Set(); G.foundAt = new Map();
  G.timeLeft = scene().time; G.streak = 0; G.misses = 0; G.hints = 3;
  G.hintId = null; G.particles = []; G.ripples = []; G.lastTickSec = -1;
  if (!keepScore) { G.score = 0; }
  G.sceneScore = 0; G.startedAt = performance.now();
  G.state = 'play';
  hideOverlay(); syncHud();
  setMsg(`Scene ${i + 1} · ${scene().name} — ${scene().diffs.length} differences are hiding. Go!`);
}

function setMsg(t) { $('msg').textContent = t; }

function syncHud() {
  $('remain').textContent = remain();
  $('found').textContent = `${G.found.size} / ${scene().diffs.length}`;
  $('score').textContent = G.score.toLocaleString();
  $('streak').textContent = '×' + mult();
  const t = Math.max(0, Math.ceil(G.timeLeft));
  $('clock').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('clockChip').classList.toggle('warn', G.state === 'play' && G.timeLeft <= 15);
  const frac = Math.max(0, G.timeLeft / scene().time);
  $('timefill').style.width = (frac * 100).toFixed(1) + '%';
  $('timefill').classList.toggle('low', frac < 0.18);
  $('sceneName').textContent = `Scene ${G.scene + 1} · ${scene().name}`;
  $('dots').innerHTML = scene().diffs
    .map((d) => `<div class="dot${G.found.has(d.id) ? ' found' : ''}"></div>`).join('');
  $('hintBtn').textContent = `💡 Hint · ${G.hints}`;
  $('hintBtn').disabled = G.state !== 'play' || G.hints <= 0;
  $('pauseBtn').textContent = G.state === 'pause' ? '▶ Resume' : '⏸ Pause';
}

/* ---------------- overlays ---------------- */

function showOverlay(html) { $('card').innerHTML = html; $('overlay').classList.add('show'); }
function hideOverlay() { $('overlay').classList.remove('show'); }

function menuCard() {
  const btns = SCENES.map((s, i) => `
    <button class="sceneBtn" data-scene="${i}" ${i < G.unlocked ? '' : 'disabled'}>
      ${i < G.unlocked ? ['🌅', '🏮', '🔭'][i] : '🔒'} Scene ${i + 1} · ${s.name}
      ${G.stars[i] ? '★'.repeat(G.stars[i]) : ''}
      <small>${s.diffs.length} differences · ${Math.floor(s.time / 60)}:${String(s.time % 60).padStart(2, '0')} on the clock<br>${s.blurb}</small>
    </button>`).join('');
  showOverlay(`
    <h2>🔎 Twinlight</h2>
    <p>Two pictures side by side — but one of them is lying.
       Click every difference on <b>either</b> panel before the light runs out.
       Fast finds build a streak multiplier; wrong clicks cost <b>5 seconds</b>.</p>
    <div class="scenes">${btns}</div>
    <p style="font-size:13px">💡 3 hints per scene (−150 pts) · <kbd>H</kbd> hint · <kbd>P</kbd> pause · <kbd>R</kbd> restart</p>`);
  document.querySelectorAll('[data-scene]').forEach((b) =>
    b.addEventListener('click', () => { sfx.unlock(); startScene(+b.dataset.scene); }));
}

function winCard(campaign) {
  const frac = G.timeLeft / scene().time;
  const stars = frac > 0.32 && G.misses <= 2 ? 3 : frac > 0.12 ? 2 : 1;
  G.stars[G.scene] = Math.max(G.stars[G.scene], stars);
  G.unlocked = Math.min(3, Math.max(G.unlocked, G.scene + 2));
  save();
  const next = G.scene < 2;
  showOverlay(`
    <h2>${campaign ? '🏆 Every lie exposed!' : '✨ Scene clear!'}</h2>
    <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    <p>All ${scene().diffs.length} differences found with <b>${Math.ceil(G.timeLeft)}s</b> to spare ·
       ${G.misses} wrong click${G.misses === 1 ? '' : 's'} · best streak ×${Math.min(4, 1 + Math.floor(G.bestStreak / 3))}<br>
       Score <b>${G.score.toLocaleString()}</b>${campaign ? ' — you beat all three scenes. The twin pictures surrender.' : ''}</p>
    <div class="row">
      ${next ? `<button class="gold" id="nextBtn">Next scene ▶</button>` : ''}
      <button id="againBtn">↺ Replay scene</button>
      <button id="menuBtn">Scenes</button>
    </div>`);
  if (next) $('nextBtn').addEventListener('click', () => startScene(G.scene + 1, true));
  $('againBtn').addEventListener('click', () => startScene(G.scene));
  $('menuBtn').addEventListener('click', () => { G.state = 'menu'; menuCard(); syncHud(); });
}

function loseCard() {
  showOverlay(`
    <h2>🌑 The light ran out</h2>
    <p>${remain()} difference${remain() === 1 ? ' was' : 's were'} still hiding — look for the
       pulsing rings. You found ${G.found.size} of ${scene().diffs.length}.</p>
    <div class="row">
      <button class="gold" id="retryBtn">↺ Try again</button>
      <button id="menuBtn2">Scenes</button>
    </div>`);
  $('retryBtn').addEventListener('click', () => startScene(G.scene));
  $('menuBtn2').addEventListener('click', () => { G.state = 'menu'; menuCard(); syncHud(); });
}

function pauseCard() {
  showOverlay(`
    <h2>⏸ Paused</h2>
    <p>${remain()} still hidden in ${scene().name}. The clock is holding its breath.</p>
    <div class="row">
      <button class="gold" id="resumeBtn">▶ Resume</button>
      <button id="restartBtn2">↺ Restart scene</button>
      <button id="menuBtn3">Scenes</button>
    </div>`);
  $('resumeBtn').addEventListener('click', togglePause);
  $('restartBtn2').addEventListener('click', () => startScene(G.scene));
  $('menuBtn3').addEventListener('click', () => { G.state = 'menu'; menuCard(); syncHud(); });
}

/* ---------------- rules ---------------- */

function burst(x, y) {
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 60 + Math.random() * 170;
    G.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.75 + Math.random() * 0.4, age: 0,
      col: ['#ffd97a', '#9fd8ff', '#b5e7a0', '#ffb7d5'][i % 4], r: 2 + Math.random() * 3,
    });
  }
}

function clickPanel(px, py, panelX) {
  if (G.state !== 'play') return;
  const lx = px - panelX, ly = py - PANEL.y;
  const hit = scene().diffs.find((d) => !G.found.has(d.id) &&
    Math.hypot(d.x - lx, d.y - ly) <= Math.max(d.r, 26));
  if (hit) {
    G.found.add(hit.id); G.foundAt.set(hit.id, performance.now());
    G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak);
    const pts = 100 * mult();
    G.score += pts; G.sceneScore += pts;
    burst(panelX + hit.x, PANEL.y + hit.y);
    burst((panelX === PANEL.lx ? PANEL.rx : PANEL.lx) + hit.x, PANEL.y + hit.y);
    sfx.find(G.streak);
    setMsg(`✔ Found: ${hit.label} (+${pts}) — ${remain()} still hidden.`);
    if (remain() === 0) {
      const bonus = Math.ceil(G.timeLeft) * 5;
      G.score += bonus; G.state = 'win';
      sfx.win(); syncHud(); winCard(G.scene === 2);
      setMsg(`Scene clear! Time bonus +${bonus}.`);
      return;
    }
  } else {
    G.misses++; G.streak = 0; G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.shakeUntil = performance.now() + 320; G.shakePanel = panelX;
    G.ripples.push({ x: px, y: py, age: 0 });
    sfx.miss();
    setMsg('✘ Nothing there — −5 seconds. The pictures smirk.');
    if (G.timeLeft <= 0) return timeOut();
  }
  syncHud();
}

function timeOut() {
  G.state = 'lose'; sfx.lose(); syncHud(); loseCard();
  setMsg('Time up — the remaining differences pulse in red.');
}

function useHint() {
  if (G.state !== 'play' || G.hints <= 0 || remain() === 0) return;
  const hidden = scene().diffs.filter((d) => !G.found.has(d.id));
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  G.hints--; G.hintId = pick.id; G.hintUntil = performance.now() + 1900;
  G.score = Math.max(0, G.score - 150);
  sfx.hint();
  setMsg('💡 A ring pulses where something is hiding… (−150)');
  syncHud();
}

function togglePause() {
  if (G.state === 'play') { G.state = 'pause'; pauseCard(); }
  else if (G.state === 'pause') { G.state = 'play'; hideOverlay(); }
  syncHud();
}

/* ---------------- drawing ---------------- */

function drawPanel(panelX, altered, now) {
  const shake = now < G.shakeUntil && G.shakePanel === panelX
    ? Math.sin(now / 18) * 5 * ((G.shakeUntil - now) / 320) : 0;
  c.save();
  c.translate(panelX + shake, PANEL.y);
  c.beginPath(); c.roundRect(0, 0, PANEL.w, PANEL.h, 14); c.clip();
  scene().draw(c, altered);
  // vignette
  const vg = c.createRadialGradient(300, 250, 240, 300, 250, 460);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,8,20,.28)');
  c.fillStyle = vg; c.fillRect(0, 0, PANEL.w, PANEL.h);
  // found markers
  for (const d of scene().diffs) {
    if (G.found.has(d.id)) {
      const age = (now - (G.foundAt.get(d.id) || now)) / 1000;
      const pop = age < 0.35 ? 1 + Math.sin((age / 0.35) * Math.PI) * 0.35 : 1;
      const r = Math.max(24, d.r * 0.78) * pop;
      c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
      c.strokeStyle = '#ffd97a'; c.lineWidth = 4; c.stroke();
      c.beginPath(); c.arc(d.x, d.y, r + 4, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(255,217,122,.35)'; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.arc(d.x + r * 0.72, d.y - r * 0.72, 11, 0, Math.PI * 2);
      c.fillStyle = '#57d9a3'; c.fill();
      c.strokeStyle = '#0d3a28'; c.lineWidth = 2.6; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(d.x + r * 0.72 - 5, d.y - r * 0.72);
      c.lineTo(d.x + r * 0.72 - 1.5, d.y - r * 0.72 + 4);
      c.lineTo(d.x + r * 0.72 + 5.5, d.y - r * 0.72 - 4);
      c.stroke();
    } else if (G.state === 'lose') {
      const r = Math.max(24, d.r * 0.78) + Math.sin(now / 220) * 4;
      c.beginPath(); c.arc(d.x, d.y, r, 0, Math.PI * 2);
      c.strokeStyle = '#ff6b5e'; c.lineWidth = 4; c.setLineDash([9, 7]); c.stroke(); c.setLineDash([]);
    } else if (G.hintId === d.id && now < G.hintUntil) {
      const t = 1 - (G.hintUntil - now) / 1900;
      for (let k = 0; k < 3; k++) {
        const rr = 14 + ((t * 2.2 + k / 3) % 1) * 46;
        c.beginPath(); c.arc(d.x, d.y, rr, 0, Math.PI * 2);
        c.strokeStyle = `rgba(159,216,255,${0.85 - rr / 70})`; c.lineWidth = 3.4; c.stroke();
      }
    }
  }
  c.restore();
  // frame + label
  c.beginPath(); c.roundRect(panelX + shake, PANEL.y, PANEL.w, PANEL.h, 14);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.stroke();
  const label = altered.size ? 'THE TWIN' : 'THE ORIGINAL';
  c.font = 'bold 13px "Trebuchet MS", sans-serif'; c.textAlign = 'left';
  const w = c.measureText(label).width + 22;
  c.beginPath(); c.roundRect(panelX + shake + 12, PANEL.y + PANEL.h - 36, w, 24, 12);
  c.fillStyle = 'rgba(8,12,28,.62)'; c.fill();
  c.fillStyle = altered.size ? '#9fd8ff' : '#ffd97a';
  c.fillText(label, panelX + shake + 23, PANEL.y + PANEL.h - 19);
}

function draw(now) {
  c.clearRect(0, 0, cv.width, cv.height);
  drawPanel(PANEL.lx, new Set(), now);
  drawPanel(PANEL.rx, new Set(scene().diffs.map((d) => d.id)), now);
  // mirror cursor: ring here, ghost ring on the twin
  if (G.mouse && G.state === 'play') {
    const { x, y } = G.mouse;
    const inL = x >= PANEL.lx && x <= PANEL.lx + PANEL.w;
    const inR = x >= PANEL.rx && x <= PANEL.rx + PANEL.w;
    if ((inL || inR) && y >= PANEL.y && y <= PANEL.y + PANEL.h) {
      const lx = inL ? x - PANEL.lx : x - PANEL.rx;
      for (const [px, ghost] of [[inL ? PANEL.lx : PANEL.rx, false], [inL ? PANEL.rx : PANEL.lx, true]]) {
        c.beginPath(); c.arc(px + lx, y, 17, 0, Math.PI * 2);
        c.strokeStyle = ghost ? 'rgba(159,216,255,.75)' : 'rgba(255,255,255,.9)';
        c.lineWidth = 2.2; if (ghost) c.setLineDash([5, 5]);
        c.stroke(); c.setLineDash([]);
        c.beginPath(); c.arc(px + lx, y, 2.2, 0, Math.PI * 2);
        c.fillStyle = ghost ? '#9fd8ff' : '#fff'; c.fill();
      }
    }
  }
  // miss ripples
  for (const r of G.ripples) {
    c.beginPath(); c.arc(r.x, r.y, 8 + r.age * 90, 0, Math.PI * 2);
    c.strokeStyle = `rgba(255,107,94,${Math.max(0, 0.9 - r.age * 2.2)})`;
    c.lineWidth = 3.4; c.stroke();
    c.strokeStyle = `rgba(255,107,94,${Math.max(0, 1 - r.age * 2.6)})`;
    c.lineWidth = 4; c.lineCap = 'round';
    const s = 9;
    c.beginPath();
    c.moveTo(r.x - s, r.y - s); c.lineTo(r.x + s, r.y + s);
    c.moveTo(r.x + s, r.y - s); c.lineTo(r.x - s, r.y + s);
    c.stroke();
  }
  // particles
  for (const p of G.particles) {
    c.globalAlpha = Math.max(0, 1 - p.age / p.life);
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    c.fillStyle = p.col; c.fill();
  }
  c.globalAlpha = 1;
}

/* ---------------- loop + input ---------------- */

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (G.state === 'play' && !SHOT) {
    G.timeLeft -= dt;
    const sec = Math.ceil(G.timeLeft);
    if (sec !== G.lastTickSec) {
      G.lastTickSec = sec;
      if (sec <= 10 && sec > 0) sfx.tick();
      syncHud();
    }
    if (G.timeLeft <= 0) { G.timeLeft = 0; timeOut(); }
  }
  for (const p of G.particles) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
  G.particles = G.particles.filter((p) => p.age < p.life);
  for (const r of G.ripples) r.age += dt;
  G.ripples = G.ripples.filter((r) => r.age < 0.45);
  draw(now);
  requestAnimationFrame(frame);
}

function canvasPos(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
}
cv.addEventListener('mousemove', (e) => { G.mouse = canvasPos(e); });
cv.addEventListener('mouseleave', () => { G.mouse = null; });
cv.addEventListener('click', (e) => {
  sfx.unlock();
  const { x, y } = canvasPos(e);
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return;
  if (x >= PANEL.lx && x <= PANEL.lx + PANEL.w) clickPanel(x, y, PANEL.lx);
  else if (x >= PANEL.rx && x <= PANEL.rx + PANEL.w) clickPanel(x, y, PANEL.rx);
});
$('hintBtn').addEventListener('click', useHint);
$('pauseBtn').addEventListener('click', togglePause);
$('restartBtn').addEventListener('click', () => { if (G.state !== 'menu') startScene(G.scene); });
$('soundBtn').addEventListener('click', () => { $('soundBtn').textContent = sfx.toggle() ? '🔇' : '🔊'; });
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') togglePause();
  else if (k === 'r' && G.state !== 'menu') startScene(G.scene);
  else if (k === 'm') $('soundBtn').click();
  else if (k === 'enter' && G.state === 'menu') { sfx.unlock(); startScene(0); }
});

/* ---------------- boot / screenshot staging ---------------- */

function stageShot() {
  const foundN = { play: 3, market: 4, observatory: 5 }[SHOT];
  if (SHOT === 'market') G.scene = 1;
  if (SHOT === 'observatory' || SHOT === 'win') G.scene = 2;
  G.state = 'play';
  G.timeLeft = scene().time * 0.62;
  G.score = 1450; G.streak = 3; G.hints = 2;
  const n = SHOT === 'win' ? scene().diffs.length : (foundN ?? 0);
  scene().diffs.slice(0, n).forEach((d, i) => {
    G.found.add(d.id);
    G.foundAt.set(d.id, performance.now() - 900 - i * 300);
  });
  if (SHOT === 'win') { G.state = 'win'; G.bestStreak = 7; winCard(true); }
  if (SHOT === 'start') { G.state = 'menu'; menuCard(); }
  G.mouse = { x: PANEL.lx + 330, y: PANEL.y + 346 };
  setMsg(SHOT === 'win' ? 'Scene clear! Time bonus +660.'
    : `✔ Found one — ${remain()} still hidden. Click a difference on either picture.`);
  syncHud();
}

if (SHOT) stageShot();
else { G.timeLeft = scene().time; menuCard(); syncHud(); }
requestAnimationFrame(frame);
