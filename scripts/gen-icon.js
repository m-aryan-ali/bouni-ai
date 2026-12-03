// Renders the BOUNI AI mascot app icon to assets/icon.png (no external deps).
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const W = 1024;
const H = 1024;
const px = new Float32Array(W * H * 4); // RGBA accumulators

function setPixel(x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  // "over" compositing
  const da = px[i + 3];
  const oa = a + da * (1 - a);
  if (oa <= 0) return;
  px[i] = (r * a + px[i] * da * (1 - a)) / oa;
  px[i + 1] = (g * a + px[i + 1] * da * (1 - a)) / oa;
  px[i + 2] = (b * a + px[i + 2] * da * (1 - a)) / oa;
  px[i + 3] = oa;
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ss = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function hex(c) {
  return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
}

// ---- 1. Background gradient ----
const bgTop = hex('#1B2145');
const bgBot = hex('#0B0E1A');
for (let y = 0; y < H; y++) {
  const t = y / H;
  const r = lerp(bgTop[0], bgBot[0], t), g = lerp(bgTop[1], bgBot[1], t), b = lerp(bgTop[2], bgBot[2], t);
  for (let x = 0; x < W; x++) setPixel(x, y, r, g, b, 1);
}

// ---- 2. Ambient warm glow behind orb ----
const glowC = hex('#FF9C5B');
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const dx = x - 512, dy = y - 560;
    const d = Math.sqrt(dx * dx + dy * dy);
    const a = ss(520, 120, d) * 0.22;
    if (a > 0.002) setPixel(x, y, glowC[0], glowC[1], glowC[2], a);
  }
}

// ---- 3. Halo ring ----
const haloC = hex('#FFD98A');
for (let y = 120; y < 420; y++) {
  for (let x = 300; x < 724; x++) {
    const ex = (x - 512) / 150, ey = (y - 262) / 46;
    const d = Math.abs(Math.sqrt(ex * ex + ey * ey) - 1) * 150;
    const core = ss(9, 3, d);
    const glow = ss(30, 6, d) * 0.35;
    const a = clamp(core + glow, 0, 1);
    if (a > 0.002) setPixel(x, y, haloC[0], haloC[1], haloC[2], a);
  }
}

// ---- 4. Orb body ----
const orbTop = hex('#FFC46B');
const orbBot = hex('#FF7A50');
const orbR = 296, ox = 512, oy = 566;
for (let y = oy - orbR - 4; y <= oy + orbR + 4; y++) {
  for (let x = ox - orbR - 4; x <= ox + orbR + 4; x++) {
    const dx = x - ox, dy = y - oy;
    const d = Math.sqrt(dx * dx + dy * dy);
    const cov = ss(orbR + 1.5, orbR - 1.5, d);
    if (cov <= 0.002) continue;
    const t = clamp((y - (oy - orbR)) / (2 * orbR), 0, 1);
    let r = lerp(orbTop[0], orbBot[0], t);
    let g = lerp(orbTop[1], orbBot[1], t);
    let b = lerp(orbTop[2], orbBot[2], t);
    // soft top-left highlight
    const hx = (x - (ox - 90)) / 170, hy = (y - (oy - 120)) / 170;
    const hl = ss(1, 0, Math.sqrt(hx * hx + hy * hy)) * 0.35;
    r = lerp(r, 255, hl); g = lerp(g, 240, hl); b = lerp(b, 210, hl);
    setPixel(x, y, r, g, b, cov);
  }
}

// ---- 5. Eyes ----
function eye(cx, cy) {
  // white
  for (let y = cy - 52; y <= cy + 52; y++)
    for (let x = cx - 52; x <= cx + 52; x++) {
      const d = Math.hypot(x - cx, y - cy);
      const a = ss(45 + 1.2, 45 - 1.2, d);
      if (a > 0.002) setPixel(x, y, 255, 252, 246, a);
    }
  // pupil
  const pxo = cx + 6, pyo = cy + 4;
  for (let y = pyo - 26; y <= pyo + 26; y++)
    for (let x = pxo - 26; x <= pxo + 26; x++) {
      const d = Math.hypot(x - pxo, y - pyo);
      const a = ss(21 + 1, 21 - 1, d);
      if (a > 0.002) setPixel(x, y, 40, 30, 54, a);
    }
  // highlight
  for (let y = pyo - 18; y <= pyo - 4; y++)
    for (let x = pxo - 16; x <= pxo - 2; x++) {
      const d = Math.hypot(x - (pxo - 9), y - (pyo - 11));
      const a = ss(7, 4, d) * 0.95;
      if (a > 0.002) setPixel(x, y, 255, 255, 255, a);
    }
}
eye(424, 512);
eye(600, 512);

// ---- 6. Smile ----
const smC = hex('#8A3D2A');
for (let y = 580; y <= 680; y++)
  for (let x = 440; x <= 584; x++) {
    const d = Math.abs(Math.hypot(x - 512, y - 596) - 58);
    const angOK = y > 596 + 10;
    if (!angOK) continue;
    const a = ss(8, 4.5, d) * 0.95;
    if (a > 0.002) setPixel(x, y, smC[0], smC[1], smC[2], a);
  }

// ---- 7. Cheeks ----
function cheek(cx, cy) {
  const c = hex('#FF6E7F');
  for (let y = cy - 40; y <= cy + 40; y++)
    for (let x = cx - 40; x <= cx + 40; x++) {
      const d = Math.hypot(x - cx, (y - cy) * 1.4);
      const a = ss(36, 6, d) * 0.30;
      if (a > 0.002) setPixel(x, y, c[0], c[1], c[2], a);
    }
}
cheek(368, 600);
cheek(656, 600);

// ---- 8. Sparkles ----
function sparkle(cx, cy, s, col, alpha) {
  for (let y = cy - s; y <= cy + s; y++)
    for (let x = cx - s; x <= cx + s; x++) {
      const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
      const d = Math.pow(dx / s, 0.72) + Math.pow(dy / s, 0.72);
      const a = ss(1.05, 0.55, d) * alpha;
      if (a > 0.002) setPixel(x, y, col[0], col[1], col[2], a);
    }
}
sparkle(214, 250, 34, hex('#FFE9B0'), 0.9);
sparkle(812, 214, 26, hex('#BFD0FF'), 0.8);
sparkle(856, 610, 30, hex('#FFD98A'), 0.75);
sparkle(168, 660, 22, hex('#BFD0FF'), 0.6);
sparkle(700, 120, 16, hex('#FFE9B0'), 0.7);

// ---- Encode PNG ----
function crc32(buf) {
  let c, crc = 0xFFFFFFFF;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xFF;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) {
  raw[y * (W * 4 + 1)] = 0;
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const o = y * (W * 4 + 1) + 1 + x * 4;
    raw[o] = Math.round(clamp(px[i], 0, 255));
    raw[o + 1] = Math.round(clamp(px[i + 1], 0, 255));
    raw[o + 2] = Math.round(clamp(px[i + 2], 0, 255));
    raw[o + 3] = Math.round(clamp(px[i + 3] * 255, 0, 255));
  }
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
const out = path.join(__dirname, '..', 'assets', 'icon.png');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, png);
console.log('wrote', out, png.length, 'bytes');
