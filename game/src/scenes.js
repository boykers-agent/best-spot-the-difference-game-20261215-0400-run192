// scenes.js — the three hand-drawn Twinlight scenes. Each scene is drawn twice
// from the same code: the left panel with no alterations, the right panel with
// every difference in its list switched on. Because both panels come from one
// drawing routine (with a seeded random generator reset per panel), the two
// pictures are identical except exactly where a difference says they are not.
// Panel space is 600 x 500.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
}
function rrect(c, x, y, w, h, r, fill) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x0, y0, x1, y1, col, w = 2) {
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function cloud(c, x, y, s, col) {
  c.fillStyle = col;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 6, 21], [-12, -10, 18], [16, -8, 16]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
  rrect(c, x - 48 * s, y, 96 * s, 16 * s, 8 * s, col);
}
function bird(c, x, y, s, col) {
  c.beginPath();
  c.moveTo(x - 13 * s, y); c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
function cat(c, x, y, s, body, eyesOpen = true) {
  ellipse(c, x, y, 15 * s, 11 * s, body);                    // body
  circle(c, x + 12 * s, y - 10 * s, 9 * s, body);            // head
  poly(c, [[x + 5 * s, y - 16 * s], [x + 8 * s, y - 24 * s], [x + 12 * s, y - 17 * s]], body);
  poly(c, [[x + 14 * s, y - 17 * s], [x + 19 * s, y - 24 * s], [x + 20 * s, y - 15 * s]], body);
  c.beginPath();                                              // tail curl
  c.moveTo(x - 14 * s, y + 4 * s);
  c.quadraticCurveTo(x - 26 * s, y - 4 * s, x - 20 * s, y - 16 * s);
  c.strokeStyle = body; c.lineWidth = 4.5 * s; c.lineCap = 'round'; c.stroke();
  if (eyesOpen) { circle(c, x + 9 * s, y - 11 * s, 1.6 * s, '#ffe9a8'); circle(c, x + 16 * s, y - 11 * s, 1.6 * s, '#ffe9a8'); }
  else { line(c, x + 6 * s, y - 11 * s, x + 12 * s, y - 11 * s, '#ffe9a8', 1.6 * s);
         line(c, x + 13 * s, y - 11 * s, x + 19 * s, y - 11 * s, '#ffe9a8', 1.6 * s); }
}
function pine(c, x, y, s, dark, light) {
  rrect(c, x - 3 * s, y - 14 * s, 6 * s, 16 * s, 2 * s, '#5a3d26');
  for (let i = 0; i < 3; i++) {
    const w = (34 - i * 8) * s, top = y - (34 + i * 24) * s;
    poly(c, [[x - w, y - (12 + i * 22) * s], [x + w, y - (12 + i * 22) * s], [x, top]], i % 2 ? light : dark);
  }
}
function stars(c, rand, n, ymax, col = 'rgba(255,246,214,') {
  for (let i = 0; i < n; i++) {
    const x = rand() * 600, y = rand() * ymax, r = 0.8 + rand() * 1.7;
    circle(c, x, y, r, col + (0.35 + rand() * 0.65) + ')');
  }
}

/* ---------------- Scene 1 · Harbor Dawn ---------------- */

function drawHarbor(c, v) {
  const rand = rng(1207);
  c.fillStyle = grad(c, 0, 0, 0, 340, [[0, '#7fb2dd'], [0.45, '#c9d9e8'], [0.78, '#f7d9a8'], [1, '#ffd9a0']]);
  c.fillRect(0, 0, 600, 340);
  // sun with rays
  const sx = 478, sy = 92;
  const glow = c.createRadialGradient(sx, sy, 8, sx, sy, 110);
  glow.addColorStop(0, 'rgba(255,226,150,.85)'); glow.addColorStop(1, 'rgba(255,226,150,0)');
  c.fillStyle = glow; c.fillRect(sx - 110, sy - 110, 220, 220);
  circle(c, sx, sy, 34, '#ffdf8e'); circle(c, sx, sy, 27, '#ffeec0');
  cloud(c, 110, 74, 0.9, 'rgba(255,251,242,.92)');
  cloud(c, 330, 52, 0.65, 'rgba(255,251,242,.8)');
  cloud(c, 540, 168, 0.55, 'rgba(255,244,226,.75)');
  // birds — one extra on the right
  bird(c, 196, 108, 1, '#3c5878'); bird(c, 238, 88, 0.8, '#3c5878'); bird(c, 150, 132, 0.7, '#4a6a8c');
  if (v.has('bird')) bird(c, 286, 124, 0.9, '#3c5878');
  // far hills
  poly(c, [[0, 300], [90, 238], [190, 282], [300, 230], [420, 288], [520, 244], [600, 290], [600, 345], [0, 345]], '#8aa7bd');
  poly(c, [[0, 322], [130, 272], [270, 312], [410, 268], [600, 318], [600, 350], [0, 350]], '#6d8fa8');
  // sea
  c.fillStyle = grad(c, 0, 330, 0, 500, [[0, '#5d93b4'], [0.5, '#41779c'], [1, '#2d5a7e']]);
  c.fillRect(0, 330, 600, 170);
  for (let i = 0; i < 70; i++) {                       // sparkle
    const x = rand() * 600, y = 338 + rand() * 150, w = 6 + rand() * 22;
    line(c, x, y, x + w, y, `rgba(255,236,190,${0.12 + rand() * 0.3})`, 2);
  }
  for (let i = 0; i < 26; i++) {                       // sun path
    const y = 336 + i * 6.2, w = 14 + rand() * 46;
    line(c, sx - w / 2 + (rand() - 0.5) * 26, y, sx + w / 2, y, 'rgba(255,214,130,.5)', 2.6);
  }
  // lighthouse on the left point
  poly(c, [[0, 356], [86, 330], [150, 356], [150, 392], [0, 392]], '#5d7186');
  const lx = 74;
  for (let i = 0; i < 5; i++) {
    const y0 = 338 - i * 30, w0 = 21 - i * 1.6, w1 = 21 - (i + 1) * 1.6;
    poly(c, [[lx - w0, y0], [lx + w0, y0], [lx + w1, y0 - 30], [lx - w1, y0 - 30]], i % 2 ? '#f3ead8' : '#c94f43');
  }
  rrect(c, lx - 15, 176, 30, 16, 3, '#33455c');
  circle(c, lx, 184, 7, v.has('beam') ? '#ffe98a' : '#9fb4c4');
  poly(c, [[lx - 18, 178], [lx + 18, 178], [lx, 156]], '#33455c');
  if (v.has('beam')) {                                  // beam only on the right
    const bg = c.createLinearGradient(lx, 184, 420, 250);
    bg.addColorStop(0, 'rgba(255,238,160,.55)'); bg.addColorStop(1, 'rgba(255,238,160,0)');
    c.fillStyle = bg; poly(c, [[lx + 6, 178], [430, 216], [430, 288], [lx + 6, 192]], bg);
  }
  rrect(c, lx - 6, 306, 12, 20, 5, '#33455c');          // lighthouse door
  // harbor cottages right
  const cottage = (x, y, w, h, wall, roof, litWindow) => {
    rrect(c, x, y, w, h, 3, wall);
    poly(c, [[x - 6, y + 2], [x + w + 6, y + 2], [x + w / 2, y - h * 0.52]], roof);
    rrect(c, x + w * 0.12, y + h * 0.3, w * 0.24, h * 0.3, 2, litWindow ? '#ffd97a' : '#54708c');
    rrect(c, x + w * 0.62, y + h * 0.3, w * 0.24, h * 0.3, 2, '#ffd97a');
    rrect(c, x + w * 0.4, y + h * 0.48, w * 0.2, h * 0.52, 3, '#5a4030');
    line(c, x + w * 0.24, y + h * 0.3, x + w * 0.24, y + h * 0.6, 'rgba(60,40,20,.5)', 2);
  };
  cottage(448, 296, 74, 52, '#e8dcc4', '#a5503c', v.has('window'));
  cottage(528, 308, 62, 44, '#d9e4ec', '#4d6f8c', true);
  cottage(392, 312, 52, 40, '#f0e2c8', '#7a5a8c', true);
  // sailboat centre
  const bx = 292, by = 398;
  line(c, bx, by - 118, bx, by - 6, '#6b4a2e', 4);
  poly(c, [[bx + 5, by - 114], [bx + 5, by - 14], [bx + 66, by - 14]], '#fbf6ea');
  poly(c, [[bx - 5, by - 104], [bx - 5, by - 14], [bx - 52, by - 14]], '#f3e7cf');
  // sail stripe — teal on the left, red on the right
  poly(c, [[bx + 5, by - 62], [bx + 38, by - 62], [bx + 48, by - 42], [bx + 5, by - 42]],
       v.has('sail') ? '#c94f43' : '#2e8b8b');
  if (!v.has('flag')) poly(c, [[bx, by - 118], [bx + 26, by - 110], [bx, by - 102]], '#e8a13c');
  poly(c, [[bx - 62, by], [bx + 72, by], [bx + 52, by + 26], [bx - 42, by + 26]], '#8c4a34');
  rrect(c, bx - 62, by - 6, 134, 9, 4, '#a85f42');
  ellipse(c, bx + 4, by + 34, 66, 7, 'rgba(20,50,80,.35)');
  // small rowboat
  poly(c, [[168, 438], [232, 438], [218, 456], [182, 456]], '#4d6f8c');
  line(c, 196, 436, 226, 420, '#6b4a2e', 3.5);
  circle(c, 200, 432, 6, '#e8b48c'); rrect(c, 194, 436, 12, 8, 3, '#c94f43');
  // buoy — orange on the left, green on the right
  poly(c, [[486, 452], [502, 452], [498, 428], [490, 428]], v.has('buoy') ? '#3f9e63' : '#e8763c');
  rrect(c, 487, 438, 14, 6, 2, '#fbf6ea');
  ellipse(c, 494, 458, 20, 4.5, 'rgba(20,50,80,.35)');
  // dock foreground with crates, lamp and the harbor cat
  c.fillStyle = '#7a5a3e'; c.fillRect(0, 462, 600, 38);
  for (let x = 8; x < 600; x += 46) line(c, x, 464, x, 498, 'rgba(60,38,20,.45)', 3);
  rrect(c, 36, 430, 34, 32, 3, '#9a7448'); rrect(c, 74, 440, 26, 22, 3, '#86633c');
  line(c, 36, 446, 70, 446, 'rgba(60,38,20,.5)', 3);
  line(c, 548, 462, 548, 398, '#33455c', 5);
  circle(c, 548, 390, 11, '#ffd97a'); circle(c, 548, 390, 16, 'rgba(255,217,122,.25)');
  poly(c, [[532, 384], [564, 384], [548, 368]], '#33455c');
  if (!v.has('cat')) cat(c, 150, 452, 1.05, '#3a3f52');
  // gulls on posts
  for (const px of [330, 404]) {
    rrect(c, px, 446, 7, 22, 2, '#6b4a2e');
    ellipse(c, px + 3, 440, 11, 7, '#fbf6ea'); circle(c, px + 12, 434, 5, '#fbf6ea');
    poly(c, [[px + 16, 434], [px + 24, 436], [px + 16, 438]], '#e8a13c');
    circle(c, px + 13, 433, 1.4, '#26303e');
  }
}

/* ---------------- Scene 2 · Lantern Night Market ---------------- */

function lantern(c, x, y, s, col, glowCol) {
  const g = c.createRadialGradient(x, y, 4, x, y, 46 * s);
  g.addColorStop(0, glowCol); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - 46 * s, y - 46 * s, 92 * s, 92 * s);
  ellipse(c, x, y, 17 * s, 21 * s, col);
  c.strokeStyle = 'rgba(90,30,20,.45)'; c.lineWidth = 1.6;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(17 * k) * s + 0.1, 21 * s, 0, 0, Math.PI * 2); c.stroke();
  }
  rrect(c, x - 8 * s, y - 25 * s, 16 * s, 6 * s, 2, '#7a4a26');
  rrect(c, x - 8 * s, y + 19 * s, 16 * s, 6 * s, 2, '#7a4a26');
  line(c, x, y + 25 * s, x, y + 38 * s, '#e8a13c', 2.4 * s);
  circle(c, x, y + 41 * s, 3.4 * s, '#e8a13c');
}

function drawMarket(c, v) {
  const rand = rng(9042);
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#141c3d'], [0.55, '#27335f'], [1, '#3a3468']]);
  c.fillRect(0, 0, 600, 500);
  stars(c, rand, 90, 240);
  // crescent moon — horns point right on the left, left on the right
  circle(c, 516, 66, 30, '#f7ecc8');
  circle(c, v.has('moon') ? 500 : 532, 58, 26, '#1a2447');
  // rooftops silhouette
  poly(c, [[0, 210], [0, 150], [70, 118], [140, 150], [140, 210]], '#1d2749');
  poly(c, [[440, 214], [440, 142], [520, 108], [600, 146], [600, 214]], '#1d2749');
  for (let i = 0; i < 12; i++) {
    const x = 16 + rand() * 110, y = 158 + rand() * 42;
    if (rand() > 0.35) rrect(c, x, y, 9, 12, 1, 'rgba(255,205,110,.9)');
    const x2 = 458 + rand() * 122, y2 = 150 + rand() * 48;
    if (rand() > 0.35) rrect(c, x2, y2, 9, 12, 1, 'rgba(255,205,110,.9)');
  }
  // string lights across the street — one bulb dark on the right
  const wire = (y0, sag, bulbs, darkAt = -1) => {
    c.beginPath(); c.moveTo(-6, y0);
    c.quadraticCurveTo(300, y0 + sag * 2, 606, y0);
    c.strokeStyle = 'rgba(10,14,30,.8)'; c.lineWidth = 2.4; c.stroke();
    const cols = ['#ffd97a', '#ff9d7a', '#9fd8ff', '#b5e7a0', '#ffb7d5'];
    for (let i = 0; i < bulbs; i++) {
      const t = (i + 0.5) / bulbs;
      const x = -6 + 612 * t, y = y0 + sag * 2 * 2 * t * (1 - t) + 8;
      line(c, x, y - 8, x, y, 'rgba(10,14,30,.8)', 2);
      if (i === darkAt) { circle(c, x, y + 5, 5.5, '#4a5578'); continue; }
      circle(c, x, y + 5, 10, 'rgba(255,220,150,.22)');
      circle(c, x, y + 5, 5.5, cols[i % cols.length]);
    }
  };
  wire(96, 34, 13, v.has('bulb') ? 8 : -1);
  wire(150, 26, 11);
  // hanging lanterns — the big centre one changes colour
  lantern(c, 92, 196, 0.95, '#e8543f', 'rgba(255,110,70,.35)');
  lantern(c, 508, 196, 0.95, '#e8a13c', 'rgba(255,190,90,.35)');
  line(c, 92, 128, 92, 172, 'rgba(10,14,30,.8)', 2.4);
  line(c, 508, 128, 508, 172, 'rgba(10,14,30,.8)', 2.4);
  // street
  c.fillStyle = grad(c, 0, 400, 0, 500, [[0, '#4a4066'], [1, '#332b4e']]);
  c.fillRect(0, 400, 600, 100);
  for (let i = 0; i < 46; i++) {
    const x = rand() * 600, y = 408 + rand() * 86;
    ellipse(c, x, y, 13 + rand() * 16, 4.5, 'rgba(255,225,180,.07)');
  }
  ellipse(c, 300, 452, 250, 34, 'rgba(255,190,110,.10)');
  // left stall — tea house; sign word changes
  const stall = (x, awnA, awnB, stripeDiff) => {
    rrect(c, x, 300, 168, 118, 4, '#5d4230');
    rrect(c, x + 10, 316, 148, 66, 3, '#7a5638');
    for (let i = 0; i < 7; i++) {                       // awning stripes
      const col = (i % 2 === 0) !== stripeDiff ? awnA : awnB;
      poly(c, [[x - 8 + i * 27, 300], [x + 19 + i * 27, 300], [x + 13 + i * 27, 262], [x - 2 + i * 27, 262]], col);
    }
    rrect(c, x - 10, 296, 188, 9, 4, 'rgba(0,0,0,.25)');
    rrect(c, x + 4, 382, 160, 14, 3, '#8a6544');        // counter
  };
  stall(28, '#c94f43', '#f3ead8', false);
  stall(404, '#2e7d8b', '#f3ead8', v.has('awning'));
  // tea sign
  rrect(c, 66, 322, 92, 40, 6, '#2c2118');
  c.strokeStyle = '#e8a13c'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(66, 322, 92, 40, 6); c.stroke();
  c.fillStyle = '#ffd97a'; c.font = 'bold 26px Georgia, serif'; c.textAlign = 'center';
  c.fillText(v.has('sign') ? 'SOUP' : 'TEA', 112, 351);
  // teapot + cups on the left counter, steam swirl differs
  ellipse(c, 66, 376, 17, 12, '#3fa7a0'); circle(c, 66, 362, 5, '#2c7a74');
  poly(c, [[80, 372], [94, 364], [82, 380]], '#3fa7a0');
  for (const cx of [116, 140]) { rrect(c, cx, 372, 16, 11, 3, '#f3ead8'); ellipse(c, cx + 8, 372, 8, 3, '#c98a4b'); }
  c.beginPath();
  c.moveTo(66, 352);
  c.bezierCurveTo(58, 338, 76, 332, 66, 318);
  if (!v.has('steam')) c.bezierCurveTo(58, 306, 74, 300, 68, 288);
  c.strokeStyle = 'rgba(240,246,255,.75)'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke();
  // right stall goods: jars — one jar changes colour; balloons lose one
  const jarCols = ['#e8a13c', '#c94f43', v.has('jar') ? '#7a5af8' : '#3fa7a0', '#e87ab0', '#9fd8ff'];
  jarCols.forEach((col, i) => {
    const jx = 428 + i * 30;
    rrect(c, jx, 348, 22, 34, 7, col);
    rrect(c, jx + 3, 342, 16, 8, 3, '#5d4230');
    rrect(c, jx + 4, 354, 5, 20, 2, 'rgba(255,255,255,.35)');
  });
  for (let i = 0; i < 8; i++) circle(c, 430 + i * 18, 404 + (i % 2) * 6, 8, ['#e8543f', '#e8a13c', '#b5e7a0'][i % 3]);
  const balloons = [[330, 300, '#e8543f'], [356, 282, '#e8a13c'], [382, 302, '#9fd8ff']];
  balloons.forEach(([bx2, by2, col], i) => {
    if (v.has('balloon') && i === 1) return;
    ellipse(c, bx2, by2, 17, 21, col);
    ellipse(c, bx2 - 6, by2 - 8, 5, 8, 'rgba(255,255,255,.4)');
    c.beginPath(); c.moveTo(bx2, by2 + 21);
    c.quadraticCurveTo(bx2 + 8, by2 + 52, 352, 398);
    c.strokeStyle = 'rgba(240,240,255,.55)'; c.lineWidth = 1.6; c.stroke();
  });
  // centre noodle cart with umbrella
  rrect(c, 232, 356, 136, 62, 6, '#6e4a30');
  rrect(c, 222, 348, 156, 14, 5, '#8a6544');
  circle(c, 262, 430, 15, '#2c2118'); circle(c, 262, 430, 6, '#8a6544');
  circle(c, 340, 430, 15, '#2c2118'); circle(c, 340, 430, 6, '#8a6544');
  line(c, 300, 356, 300, 268, '#4a3423', 5);
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i / 6) * Math.PI, a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    c.beginPath(); c.moveTo(300, 272);
    c.arc(300, 272, 104, a0, a1); c.closePath();
    c.fillStyle = i % 2 ? '#f3ead8' : '#c94f43'; c.fill();
  }
  circle(c, 300, 164, 6, '#e8a13c');
  // the big centre lantern hangs in front of the umbrella — colour is a difference
  line(c, 300, 104, 300, 122, 'rgba(10,14,30,.85)', 2.6);
  lantern(c, 300, 152, 1.2, v.has('lantern') ? '#3fa7a0' : '#e8543f',
          v.has('lantern') ? 'rgba(80,220,205,.4)' : 'rgba(255,110,70,.45)');
  ellipse(c, 272, 344, 20, 9, '#f3ead8'); ellipse(c, 272, 342, 16, 6, '#e8a13c');
  ellipse(c, 330, 344, 20, 9, '#f3ead8'); ellipse(c, 330, 342, 16, 6, '#c94f43');
  // market cat on a crate — eyes open vs asleep
  rrect(c, 176, 420, 40, 34, 3, '#7a5638');
  line(c, 176, 437, 216, 437, 'rgba(40,24,12,.5)', 3);
  cat(c, 192, 410, 1.0, '#2e3350', !v.has('cateyes'));
  // paper stars on the ground
  for (let i = 0; i < 10; i++) circle(c, 30 + rand() * 540, 448 + rand() * 42, 2.2, 'rgba(255,217,122,.5)');
}

/* ---------------- Scene 3 · Alpine Observatory ---------------- */

function drawObservatory(c, v) {
  const rand = rng(5551);
  c.fillStyle = grad(c, 0, 0, 0, 500, [[0, '#0d1730'], [0.5, '#1b2c52'], [0.8, '#2c4470'], [1, '#3d5a86']]);
  c.fillRect(0, 0, 600, 500);
  stars(c, rand, 150, 330);
  // aurora ribbons — an extra green band on the right
  const ribbon = (yBase, amp, col, phase) => {
    c.beginPath();
    for (let x = 0; x <= 600; x += 12) {
      const y = yBase + Math.sin(x / 95 + phase) * amp;
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    for (let x = 600; x >= 0; x -= 12) {
      c.lineTo(x, yBase + 44 + Math.sin(x / 95 + phase) * amp);
    }
    c.closePath(); c.fillStyle = col; c.fill();
  };
  ribbon(58, 17, 'rgba(80,230,170,.20)', 0.4);
  ribbon(96, 14, 'rgba(120,160,255,.16)', 2.1);
  if (v.has('aurora')) ribbon(132, 12, 'rgba(90,255,190,.22)', 4.0);
  // moon with a crater that vanishes
  circle(c, 88, 84, 34, '#f4ecd2');
  circle(c, 76, 72, 7, '#ddd2ae'); circle(c, 100, 96, 5.5, '#ddd2ae');
  if (!v.has('crater')) circle(c, 94, 66, 4.5, '#ddd2ae');
  circle(c, 88, 84, 52, 'rgba(244,236,210,.10)');
  // constellation — one star missing on the right
  const cons = [[392, 66], [428, 92], [466, 78], [498, 112], [534, 98]];
  c.beginPath();
  cons.forEach(([x, y], i) => i === 0 ? c.moveTo(x, y) : c.lineTo(x, y));
  c.strokeStyle = 'rgba(190,220,255,.4)'; c.lineWidth = 1.6; c.stroke();
  cons.forEach(([x, y], i) => {
    if (v.has('star') && i === 2) return;
    circle(c, x, y, 4.6, '#eaf4ff'); circle(c, x, y, 9, 'rgba(190,220,255,.25)');
  });
  // snowy peaks
  const peak = (pts, snowY) => {
    poly(c, pts, '#54688c');
    const [tx, ty] = pts[1];
    poly(c, [[tx - 34, snowY], [tx + 34, snowY], [tx, ty]], '#eef4fb');
  };
  peak([[-30, 360], [110, 196], [250, 360]], 252);
  peak([[180, 366], [330, 172], [480, 366]], 238);
  peak([[400, 360], [520, 216], [640, 360]], 272);
  // snowfield
  c.fillStyle = grad(c, 0, 348, 0, 500, [[0, '#dfeaf6'], [1, '#b9cde4']]);
  c.beginPath(); c.moveTo(0, 372);
  c.quadraticCurveTo(160, 344, 320, 366);
  c.quadraticCurveTo(470, 386, 600, 362);
  c.lineTo(600, 500); c.lineTo(0, 500); c.closePath(); c.fill();
  for (let i = 0; i < 60; i++) circle(c, rand() * 600, 380 + rand() * 112, 1.4, 'rgba(255,255,255,.8)');
  // pine forest edges
  pine(c, 34, 402, 1.15, '#1f4a44', '#2c6359');
  pine(c, 84, 420, 0.9, '#1f4a44', '#2c6359');
  pine(c, 566, 406, 1.2, '#1f4a44', '#2c6359');
  pine(c, 520, 428, 0.85, '#1f4a44', '#2c6359');
  // decorated pine — ornament colour changes
  pine(c, 452, 452, 1.5, '#20544a', '#2f7263');
  const orn = v.has('ornaments') ? '#ffd97a' : '#e8543f';
  for (const [ox, oy] of [[438, 402], [466, 396], [452, 376], [440, 428], [464, 424], [452, 352]]) {
    circle(c, ox, oy, 5, orn); circle(c, ox - 1.6, oy - 1.6, 1.6, 'rgba(255,255,255,.75)');
  }
  circle(c, 452, 330, 6, '#ffd97a');
  // observatory dome + telescope angle changes
  rrect(c, 196, 330, 150, 96, 6, '#8fa3bd');
  rrect(c, 196, 330, 150, 16, 6, '#7488a6');
  for (let i = 0; i < 4; i++) rrect(c, 214 + i * 34, 366, 20, 30, 3, '#ffd97a');
  rrect(c, 258, 398, 26, 28, 4, '#5a4030');
  c.beginPath(); c.arc(271, 332, 74, Math.PI, 0); c.closePath();
  c.fillStyle = '#c7d5e6'; c.fill();
  c.beginPath(); c.arc(271, 332, 74, Math.PI, 0);
  c.strokeStyle = 'rgba(70,95,130,.55)'; c.lineWidth = 3; c.stroke();
  for (const a of [0.35, 0.7, 1.05, 1.4]) {
    line(c, 271 + Math.cos(Math.PI + a) * 74, 332 + Math.sin(Math.PI + a) * 74,
         271 + Math.cos(Math.PI + a) * 30, 332 + Math.sin(Math.PI + a) * 30, 'rgba(70,95,130,.35)', 2.4);
  }
  // dome slit + telescope
  const ang = v.has('telescope') ? -0.98 : -0.62;
  poly(c, [[292, 262], [316, 270], [300, 332], [278, 332]], '#22344f');
  c.save(); c.translate(296, 306); c.rotate(ang);
  rrect(c, -8, -9, 96, 18, 8, '#e8eef6');
  rrect(c, 74, -12, 18, 24, 5, '#c94f43');
  rrect(c, -20, -6, 14, 12, 4, '#33455c');
  c.restore();
  circle(c, 296, 306, 10, '#33455c');
  // flag on the dome — present only on the left
  line(c, 271, 258, 271, 224, '#33455c', 3.4);
  if (!v.has('flag')) poly(c, [[271, 224], [297, 231], [271, 239]], '#e8a13c');
  // cabin with chimney smoke — ring count changes; window cross changes
  rrect(c, 66, 396, 104, 62, 4, '#7a5638');
  poly(c, [[56, 398], [180, 398], [118, 356]], '#5d4230');
  poly(c, [[56, 398], [180, 398], [118, 356]], 'rgba(255,255,255,.0)');
  poly(c, [[88, 376], [148, 376], [118, 356]], '#eef4fb');
  rrect(c, 146, 352, 16, 30, 2, '#6e4a30');
  const rings = v.has('smoke') ? 2 : 4;
  for (let i = 0; i < rings; i++) {
    circle(c, 154 + i * 7, 338 - i * 17, 7 + i * 3.4, `rgba(235,242,250,${0.75 - i * 0.15})`);
  }
  rrect(c, 82, 412, 28, 28, 3, '#ffd97a');
  line(c, 96, 412, 96, 440, '#7a5638', 3);
  if (!v.has('window')) line(c, 82, 426, 110, 426, '#7a5638', 3);
  rrect(c, 126, 414, 24, 44, 4, '#4a3423');
  circle(c, 145, 437, 2.6, '#ffd97a');
  // snowman — scarf colour changes
  circle(c, 392, 448, 27, '#f4f8fc'); circle(c, 392, 406, 19, '#f4f8fc'); circle(c, 392, 376, 13.5, '#f4f8fc');
  circle(c, 387, 373, 2, '#26303e'); circle(c, 397, 373, 2, '#26303e');
  poly(c, [[392, 377], [408, 380], [392, 382]], '#e8763c');
  rrect(c, 376, 386, 32, 9, 4, v.has('scarf') ? '#2e8b8b' : '#c94f43');
  rrect(c, 400, 392, 10, 26, 4, v.has('scarf') ? '#2e8b8b' : '#c94f43');
  line(c, 370, 404, 338, 384, '#6b4a2e', 4); line(c, 414, 404, 444, 388, '#6b4a2e', 4);
  circle(c, 392, 408, 3, '#26303e'); circle(c, 392, 424, 3, '#26303e');
  ellipse(c, 392, 476, 34, 6, 'rgba(90,120,160,.3)');
  // owl on a branch — only on the right
  line(c, 500, 330, 586, 318, '#4a3423', 7);
  if (v.has('owl')) {
    ellipse(c, 544, 300, 15, 19, '#8a6544');
    circle(c, 538, 294, 6.5, '#f3ead8'); circle(c, 551, 294, 6.5, '#f3ead8');
    circle(c, 538, 294, 3, '#26303e'); circle(c, 551, 294, 3, '#26303e');
    poly(c, [[541, 300], [548, 300], [544, 306]], '#e8a13c');
    poly(c, [[531, 284], [534, 274], [539, 283]], '#8a6544');
    poly(c, [[550, 283], [556, 274], [558, 285]], '#8a6544');
  }
  // sled + footprints
  rrect(c, 216, 458, 64, 8, 4, '#c94f43');
  line(c, 224, 466, 224, 474, '#8a6544', 4); line(c, 272, 466, 272, 474, '#8a6544', 4);
  rrect(c, 212, 474, 72, 5, 2, '#6b4a2e');
  for (let i = 0; i < 6; i++) ellipse(c, 300 + i * 17, 470 + (i % 2) * 9, 6, 3.4, 'rgba(120,150,190,.45)', 0.5);
}

export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', time: 150, draw: drawHarbor,
    blurb: 'Gulls, sails and one very smug harbor cat.',
    diffs: [
      { id: 'bird', x: 286, y: 124, r: 30, label: 'an extra gull in the sky' },
      { id: 'beam', x: 150, y: 216, r: 52, label: 'the lighthouse beam is lit' },
      { id: 'sail', x: 330, y: 346, r: 36, label: 'the sail stripe changed colour' },
      { id: 'flag', x: 305, y: 270, r: 30, label: 'the mast flag vanished' },
      { id: 'window', x: 466, y: 322, r: 30, label: 'a cottage window lit up' },
      { id: 'buoy', x: 494, y: 440, r: 30, label: 'the buoy turned green' },
      { id: 'cat', x: 152, y: 446, r: 36, label: 'the harbor cat slipped away' },
    ],
  },
  {
    id: 'market', name: 'Lantern Night Market', time: 180, draw: drawMarket,
    blurb: 'Tea, soup, balloons and a cat pretending to sleep.',
    diffs: [
      { id: 'moon', x: 516, y: 66, r: 40, label: 'the crescent moon flipped' },
      { id: 'bulb', x: 397, y: 150, r: 30, label: 'one string bulb went dark' },
      { id: 'lantern', x: 300, y: 152, r: 44, label: 'the big lantern turned teal' },
      { id: 'sign', x: 112, y: 342, r: 44, label: 'the tea sign now sells soup' },
      { id: 'steam', x: 66, y: 312, r: 34, label: 'the teapot steam shrank' },
      { id: 'awning', x: 488, y: 282, r: 52, label: 'the stall awning stripes swapped' },
      { id: 'jar', x: 499, y: 362, r: 32, label: 'one jar turned violet' },
      { id: 'balloon', x: 356, y: 282, r: 36, label: 'a balloon floated away' },
      { id: 'cateyes', x: 204, y: 400, r: 34, label: 'the market cat fell asleep' },
    ],
  },
  {
    id: 'observatory', name: 'Alpine Observatory', time: 210, draw: drawObservatory,
    blurb: 'Aurora, a snowman, and somebody watching from a branch.',
    diffs: [
      { id: 'crater', x: 94, y: 66, r: 34, label: 'a moon crater vanished' },
      { id: 'aurora', x: 300, y: 150, r: 56, label: 'a third aurora ribbon appeared' },
      { id: 'star', x: 466, y: 78, r: 34, label: 'a constellation star went out' },
      { id: 'flag', x: 284, y: 232, r: 32, label: 'the dome flag vanished' },
      { id: 'telescope', x: 330, y: 278, r: 48, label: 'the telescope tilted up' },
      { id: 'smoke', x: 164, y: 312, r: 42, label: 'the chimney smoke thinned' },
      { id: 'window', x: 96, y: 426, r: 32, label: 'the cabin window lost its crossbar' },
      { id: 'scarf', x: 392, y: 394, r: 38, label: 'the snowman changed scarves' },
      { id: 'ornaments', x: 452, y: 400, r: 52, label: 'the pine ornaments turned gold' },
      { id: 'owl', x: 544, y: 298, r: 38, label: 'an owl landed on the branch' },
    ],
  },
];
