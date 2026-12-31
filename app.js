{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const R = Math.random, PI = Math.PI;
const wait = ms => new Promise(r => setTimeout(r, calm.matches ? 0 : ms));
const press = (box, btn) => box.querySelectorAll('button').forEach(b => { const on = b === btn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });

/* ---------- Hero: one cloud of points that becomes each project ---------- */
const stops = [
  { name: 'Sayham', id: 'about', link: 'About me', text: 'Software engineer in Dhaka. Slide the scale to see what I have built.' },
  { name: 'FolioNest', id: 'folionest', text: 'Portfolio builder. 11 designs, 55+ automated tests, live now.' },
  { name: 'Tesla Pool', id: 'tesla', text: 'Ride pooling where the last seat can only be sold once.' },
  { name: 'MediCura', id: 'medicura', text: 'Appointments, prescriptions and medicine orders in one system.' },
  { name: 'Rover', id: 'rover', text: 'A vision model that labels terrain. 87.7% pixel accuracy.' },
  { name: 'Thesis', id: 'thesis', text: 'Cancer detection from tissue. 362,000+ training images.' }
];
const N = innerWidth < 820 ? 1500 : 2600;
const rnd = (a, b) => a + R() * (b - a);
/* a point on the outline or face of a flat shape, pushed back in depth */
const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [d, e] = p[j]; if ((b > y) !== (e > y) && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
const edge = p => { const i = Math.floor(R() * p.length), a = p[i], b = p[(i + 1) % p.length], t = R(); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
const carBody = [[-1.25,.28],[-1.2,-.05],[-.75,-.16],[-.35,-.52],[.4,-.55],[.85,-.16],[1.2,-.08],[1.28,.28]];
const cross = [[-.3,-.95],[.3,-.95],[.3,-.3],[.95,-.3],[.95,.3],[.3,.3],[.3,.95],[-.3,.95],[-.3,.3],[-.95,.3],[-.95,-.3],[-.3,-.3]];
const shapes = [
  /* a dotted globe and three rings that turn behind my ID card */
  i => { const a = R() * 2 * PI; if (i % 5 < 2) { const b = Math.acos(rnd(-1, 1)); return [Math.sin(b) * Math.cos(a) * 1.05, Math.cos(b) * 1.05 - .12, Math.sin(b) * Math.sin(a) * 1.05]; }
    const k = i % 3, r = 1.12 + k * .13 + rnd(-.012, .012), t = [.1, -.13, .04][k]; return [Math.cos(a) * r, .5 + k * .1 + Math.cos(a) * t, Math.sin(a) * r]; },
  i => { const k = i % 4, z = k * .38 - .57, w = .72, h = .95, ox = (k - 1.5) * .2, oy = (k - 1.5) * -.1; const u = R();
    if (u < .34) { const e = edge([[-w,-h],[w,-h],[w,h],[-w,h]]); return [e[0] + ox, e[1] + oy, z]; }
    if (u < .62) return [rnd(-.55, .55) + ox, rnd(-.72, -.2) + oy, z];
    return [rnd(-.55, .35) + ox, -.02 + Math.floor(R() * 5) * .17 + oy, z]; },
  i => { const u = R();
    if (u < .3) { const a = R() * 2 * PI, s = R() < .5 ? -1 : 1, r = R() < .6 ? .25 : .12; return [(R() < .5 ? -.72 : .74) + Math.cos(a) * r, .3 + Math.sin(a) * r, s * .55]; }
    if (u < .62) { const e = edge(carBody); return [e[0], e[1], rnd(-.52, .52)]; }
    let x, y; do { x = rnd(-1.3, 1.3); y = rnd(-.6, .3); } while (!inPoly(x, y, carBody)); return [x, y, R() < .5 ? -.52 : .52]; },
  i => { if (R() < .55) { const e = edge(cross); return [e[0], e[1], rnd(-.28, .28)]; }
    let x, y; do { x = rnd(-1, 1); y = rnd(-1, 1); } while (!inPoly(x, y, cross)); return [x, y, R() < .5 ? -.28 : .28]; },
  i => { const s = Math.ceil(Math.sqrt(N)), x = (i % s) / s * 2.7 - 1.35, z = Math.floor(i / s) / s * 2.2 - 1.1;
    const y = .35 - .3 * Math.sin(x * 2.3 + .6) * Math.cos(z * 2.1) - .12 * Math.sin(x * 6 + z * 4) - .55 * Math.exp(-((x - .45) ** 2 + (z + .3) ** 2) * 9); return [x, y, z]; },
  i => { const c = [[0,0,0,.62],[.78,.25,.2,.36],[-.72,.36,-.1,.4],[-.42,-.68,.15,.34],[.5,-.66,-.2,.38],[.1,.82,.1,.32]][i % 9 < 4 ? 0 : (i % 9) - 3] || [0,0,0,.62];
    const a = R() * 2 * PI, b = Math.acos(rnd(-1, 1)), r = c[3] * (R() < .18 ? .35 : 1); return [c[0] + Math.sin(b) * Math.cos(a) * r, c[1] + Math.cos(b) * r, c[2] + Math.sin(b) * Math.sin(a) * r]; }
].map(f => Array.from({ length: N }, (_, i) => f(i)));

const cv = $('cloud'), cx = cv.getContext('2d');
let W = 0, H = 0, at = 0, goal = 0, ry = -.55, rx = -.16, vy = 0, grab = null, seen = true, mx = -9e3, my = -9e3, idle = 0;
const push = new Float32Array(N * 2);
const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); draw(); };
function draw() {
  cx.clearRect(0, 0, W, H);
  const a = Math.min(Math.floor(at), 4), t0 = at - a, m = ease(at), S = Math.min(W * .34, H * .4) * (1 - .26 * m), CX = W * (.5 + .16 * m), CY = H * (.52 - .08 * m), cyy = Math.cos(ry), sy = Math.sin(ry), cxx = Math.cos(rx), sx = Math.sin(rx), A = shapes[a], B = shapes[a + 1];
  for (let i = 0; i < N; i++) {
    const lag = (i % 97) / 97 * .5, k = Math.max(0, Math.min(1, (t0 - lag) / .5)), e = k * k * (3 - 2 * k), p = A[i], q = B[i], far = Math.sin(e * PI) * .35 * ((i % 13) / 13 - .5);
    const x = p[0] + (q[0] - p[0]) * e + far, y = p[1] + (q[1] - p[1]) * e + far, z = p[2] + (q[2] - p[2]) * e;
    const X = x * cyy + z * sy, Z = -x * sy + z * cyy, Y = y * cxx - Z * sx, D = y * sx + Z * cxx, f = 3.4 / (3.4 + D);
    let u = CX + X * S * f, v = CY + Y * S * f;
    const dx = u - mx, dy = v - my, d2 = dx * dx + dy * dy;
    if (d2 < 6400) { const d = Math.sqrt(d2) || 1, g = (80 - d) * .12; push[i * 2] += dx / d * g; push[i * 2 + 1] += dy / d * g; }
    push[i * 2] *= .86; push[i * 2 + 1] *= .86; u += push[i * 2]; v += push[i * 2 + 1];
    const s = Math.max(1, 2.7 * f - .5);
    cx.fillStyle = i % 9 === 0 ? '#ff4f00' : D > .35 ? '#8b9097' : D > -.2 ? '#44484e' : '#0d0e10';
    cx.fillRect(u, v, s, s);
  }
  hang(m);
}

/* the photo on the card: dots gather into a face, then sharpen into the real picture */
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const pic = new Image(), ph = $('photo'), px2 = ph.getContext('2d');
let bits = [], form = 0;
pic.onload = () => {
  const gw = 84, gh = Math.round(gw * pic.naturalHeight / pic.naturalWidth), c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = gw; c.height = gh; g.drawImage(pic, 0, 0, gw, gh);
  try { const d = g.getImageData(0, 0, gw, gh).data;
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = (y * gw + x) * 4; if (d[i + 3] > 120) { const a = R() * 2 * PI, r = rnd(.4, 1.1); bits.push([(x + .5) / gw, (y + .5) / gh, `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`, .5 + Math.cos(a) * r, .5 + Math.sin(a) * r, R() * .45, 1 / gw]); } }
  } catch { form = 1; }
  if (calm.matches) form = 1;
  portrait();
};
function portrait() {
  if (!pic.naturalWidth) return;
  const PW = 246, PH = 236, w = 232, h = w * pic.naturalHeight / pic.naturalWidth, x = (PW - w) / 2, y = 6, solid = ease((form - .8) / .2);
  if (ph.width !== PW * 3) { ph.width = PW * 3; ph.height = PH * 3; }
  px2.setTransform(3, 0, 0, 3, 0, 0); px2.clearRect(0, 0, PW, PH); px2.imageSmoothingQuality = 'high';
  if (solid > 0) { px2.globalAlpha = solid; px2.drawImage(pic, x, y, w, h); }
  if (solid < 1) for (const b of bits) {
    const e = ease((form / .85 - b[5]) / .55), q = (1 - e) * 1.6, c = Math.cos(q), s = Math.sin(q), u = b[3] - .5 + (b[0] - b[3]) * e, v = b[4] - .5 + (b[1] - b[4]) * e, z = b[6] * w * (.5 + .5 * e);
    px2.globalAlpha = Math.min(1, .25 + e) * (1 - solid); px2.fillStyle = b[2]; px2.fillRect(x + (u * c - v * s + .5) * w - z / 2, y + (u * s + v * c + .5) * h - z / 2, z, z);
  }
  px2.globalAlpha = 1;
}

/* the lanyard: a stretchy strap with a card that swings from its clip */
const idc = $('card'), turn = $('turn');
const C = { x: 0, y: -480, vx: 0, vy: 0, a: .22, w: 0, s: 1, ax: 0, len: 60, flip: 0, to: 0, tx: 0, ty: 0, hx: 0, hy: 0, on: false };
let hold = null, last = 0;
function rig(m) {
  const k = Math.min(1.1, H * .8 / 400, W * .72 / 270);
  C.s = k * (1 - .4 * m); C.ax = Math.max(135 * C.s + 6, W * (.5 - .3 * m)); C.len = H * (.105 + .2 * m) + 18;
  if (!C.on) { C.on = true; C.x = C.ax + 34; }
  if (calm.matches) { C.x = C.ax; C.y = C.len; C.a = C.w = 0; }
}
function swing(dt, t) {
  const g = 2600, dx = C.x - C.ax, dy = C.y + 30, d = Math.hypot(dx, dy) || 1, rest = C.len + 30, ovx = C.vx;
  if (hold) {
    let tx = hold.x + Math.sin(C.a) * hold.oy - Math.cos(C.a) * hold.ox, ty = hold.y - Math.cos(C.a) * hold.oy - Math.sin(C.a) * hold.ox;
    const ex = tx - C.ax, ey = ty + 30, e = Math.hypot(ex, ey) || 1, far = e > rest ? rest + 170 * (1 - Math.exp((rest - e) / 170)) : e;
    tx = Math.max(-20, Math.min(W + 10, C.ax + ex / e * far)); ty = Math.max(C.len * .45, -30 + ey / e * far);
    C.vx = (tx - C.x) * 22; C.vy = (ty - C.y) * 22;
  } else {
    C.vy += g * dt; C.vx += Math.sin(t * .9) * 34 * dt;
    if (d > rest) { const nx = dx / d, ny = dy / d, v = C.vx * nx + C.vy * ny, f = -420 * (d - rest) - 26 * v; C.vx += nx * f * dt; C.vy += ny * f * dt; }
    C.vx *= 1 - 1.9 * dt; C.vy *= 1 - .9 * dt;
    if (C.vy < -420) C.vy = -420;
  }
  C.x += C.vx * dt; C.y += C.vy * dt;
  const arm = 300 * C.s, pull = Math.max(-9000, Math.min(9000, (C.vx - ovx) / dt));
  C.w += (pull * Math.cos(C.a) - g * Math.sin(C.a)) / arm * dt; C.w *= 1 - 3.4 * dt; C.w = Math.max(-7, Math.min(7, C.w)); C.a += C.w * dt;
}
function hang(m) {
  const now = performance.now(), gap = Math.min(.04, (now - last) / 1000); last = now; rig(m);
  if (!calm.matches) { const n = Math.max(1, Math.ceil(gap / .006)); for (let i = 0; i < n; i++) swing(gap / n, now / 1000); }
  const sp = calm.matches ? 1 : 1 - Math.exp(-gap * 9);
  C.flip += (C.to - C.flip) * sp; C.tx += (C.hx - C.tx) * sp; C.ty += (C.hy - C.ty) * sp;
  /* two straps meet at the clip; a loose strap sags to the side */
  const slack = Math.max(0, C.len + 30 - Math.hypot(C.x - C.ax, C.y + 30)), wide = 15 * Math.max(.75, C.s);
  for (const [o, col] of [[-1, '#3a3d42'], [1, '#0d0e10']]) {
    const x0 = C.ax + o * 20 * C.s, path = () => { cx.beginPath(); cx.moveTo(x0, -30); cx.quadraticCurveTo((x0 + C.x) / 2 + o * (4 + slack * .7), (C.y - 30) / 2 + slack * .6, C.x, C.y + 4); };
    cx.lineCap = 'butt'; cx.setLineDash([]); cx.strokeStyle = col; cx.lineWidth = wide; path(); cx.stroke();
    if (o > 0) { cx.strokeStyle = '#ff4f00'; cx.lineWidth = wide * .2; cx.setLineDash([wide * .9, wide * .7]); path(); cx.stroke(); cx.setLineDash([]); }
  }
  const lean = Math.max(-26, Math.min(26, C.vx * .022)) + C.ty;
  idc.style.transform = `translate(${C.x - 135}px,${C.y + 24}px) rotate(${C.a}rad) scale(${C.s})`;
  turn.style.transform = `rotateX(${C.tx}deg) rotateY(${C.flip * 180 + lean}deg)`;
  idc.style.setProperty('--gx', (lean * 2.4 + C.a * 60 - 30) + '%'); idc.style.setProperty('--fx', (lean * 9 + C.a * 260) + 'deg');
}
const flip = () => { C.to = C.to ? 0 : 1; idc.setAttribute('aria-pressed', !!C.to); if (!C.to && bits.length && !calm.matches) form = .2; };
const spot = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
idc.addEventListener('pointerdown', e => { if (e.button) return; idle = 1; const [x, y] = spot(e), dx = x - C.x, dy = y - C.y, c = Math.cos(C.a), s = Math.sin(C.a); hold = { x, y, ox: dx * c + dy * s, oy: dy * c - dx * s, sx: x, sy: y, moved: false }; idc.setPointerCapture(e.pointerId); });
idc.addEventListener('pointermove', e => {
  const [x, y] = spot(e);
  if (hold) { hold.x = x; hold.y = y; if (Math.hypot(x - hold.sx, y - hold.sy) > 6) hold.moved = true; return; }
  if (e.pointerType !== 'mouse' || calm.matches) return;
  C.hy = Math.max(-1, Math.min(1, (x - C.x) / (135 * C.s))) * 13; C.hx = -Math.max(-1, Math.min(1, (y - C.y - 220 * C.s) / (200 * C.s))) * 9; C.vx += Math.max(-20, Math.min(20, e.movementX)) * .5;
});
let dragged = false;
idc.addEventListener('pointerup', () => { dragged = !!hold && hold.moved; hold = null; });
idc.addEventListener('pointercancel', () => { hold = null; });
idc.addEventListener('pointerleave', () => { C.hx = C.hy = 0; });
idc.addEventListener('click', () => { if (dragged) { dragged = false; return; } idle = 1; flip(); });
let lastN = -1;
const show = () => { const n = Math.round(goal); if (n === lastN) return; lastN = n; const s = stops[n]; $('dName').textContent = s.name; $('dText').textContent = s.text; $('dLink').href = '#' + s.id; $('dLink').textContent = s.link || 'Open project'; press($('stops'), $('stops').children[n]); $('scale').setAttribute('aria-valuetext', s.name); };
function frame() {
  if (seen && !document.hidden) {
    at += (goal - at) * (calm.matches ? 1 : .07);
    if (pic.naturalWidth && !calm.matches && bits.length) { if (form < 1) { form = Math.min(1, form + .0085); portrait(); } }
    if (!grab && !calm.matches) { ry += .0028 + vy; vy *= .95; }
    draw();
  }
  requestAnimationFrame(frame);
}
$('ticks').innerHTML = Array.from({ length: 101 }, (_, i) => `<i${i % 20 ? '' : ' class="big"'}></i>`).join('');
$('stops').innerHTML = stops.map(s => `<button type="button">${s.name}</button>`).join('');
$('stops').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; idle = 1; goal = [...$('stops').children].indexOf(b); $('scale').value = goal; show(); });
$('scale').addEventListener('input', e => { idle = 1; goal = +e.target.value; show(); });
$('scale').addEventListener('change', e => { goal = Math.round(goal); e.target.value = goal; show(); });
cv.addEventListener('pointerdown', e => { grab = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (grab) { vy = (e.clientX - grab[0]) * .0012; ry += (e.clientX - grab[0]) * .008; rx = Math.max(-1, Math.min(.8, rx - (e.clientY - grab[1]) * .006)); grab = [e.clientX, e.clientY]; } });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { grab = null; mx = -9e3; });
cv.addEventListener('pointerleave', () => { mx = -9e3; });
const sizeWatch = new ResizeObserver(fit); sizeWatch.observe(cv);
const seenWatch = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); seenWatch.observe(cv);
pic.src = 'assets/portrait.webp';
show(); fit(); frame();
/* gently shows the next project until the visitor takes over */
let beat = 0;
const tour = setInterval(() => { if (++beat < 2) return; if (idle || calm.matches) return clearInterval(tour); if (seen && !grab && !hold) { goal = (Math.round(goal) + 1) % 6; $('scale').value = goal; show(); } }, 5200);

/* ---------- The last seat ---------- */
const [la, lb] = ['laneA', 'laneB'].map(id => $(id).querySelector('ol'));
let busy = false;
const step = (l, t, c = '') => { const li = document.createElement('li'); li.textContent = t; li.className = c; l.append(li); };
const seat = (t, c = '') => { $('seats').textContent = t; $('seatSvg').setAttribute('class', c); };
$('lock').addEventListener('change', e => { $('lockTxt').textContent = e.target.checked ? 'Row lock on' : 'Row lock off'; if (!busy) { la.innerHTML = lb.innerHTML = ''; seat('1 seat left'); $('verdict').textContent = e.target.checked ? 'Now the seat can only be touched by one request at a time.' : 'Now both requests can read the seat at the same moment.'; } });
$('fire').addEventListener('click', async () => {
  if (busy) return; busy = true; $('fire').disabled = $('lock').disabled = true; la.innerHTML = lb.innerHTML = ''; seat('1 seat left'); $('verdict').textContent = 'Two requests are on their way.';
  const safe = $('lock').checked, first = R() < .5, A = first ? la : lb, B = first ? lb : la, w = first ? 'Nadia' : 'Rafi', l = first ? 'Rafi' : 'Nadia';
  step(A, 'Asks for the seat'); step(B, 'Asks for the seat'); await wait(750);
  if (safe) {
    step(A, 'Locks the row'); await wait(500); step(B, 'Waits for the lock'); await wait(700);
    step(A, 'Reads: 1 seat left'); await wait(650); step(A, 'Seat booked', 'ok'); seat('0 seats left', 'taken'); await wait(700);
    step(B, 'Reads: 0 seats left'); await wait(600); step(B, 'Told the ride is full', 'no');
    $('verdict').textContent = `${w} got there first. ${l} had to wait, saw the true number and got an honest answer.`;
  } else {
    step(A, 'Reads: 1 seat left'); await wait(250); step(B, 'Reads: 1 seat left'); await wait(800);
    step(A, 'Seat booked', 'ok'); seat('0 seats left', 'taken'); await wait(600); step(B, 'Seat booked too', 'bad'); seat('Sold twice', 'over');
    $('verdict').textContent = 'Both saw one free seat, so both booked it. Someone is left standing on the road. Turn the lock on and try again.';
  }
  busy = false; $('fire').disabled = $('lock').disabled = false; $('fire').textContent = 'Send them again';
});

/* ---------- Eleven styles ---------- */
const G = 'Georgia,"Times New Roman",serif', Sa = 'Geist,system-ui,sans-serif', Mo = 'Consolas,"Courier New",monospace', Im = 'Impact,"Arial Narrow Bold",sans-serif';
const styles = [
  ['Studio', '#ffffff', '#101114', '#ff4f00', '#101114', Sa, '99px'], ['Gazette', '#f7f3ea', '#1d1a16', '#8e1b2e', '#ffffff', G, '0px', { '--w': 400 }],
  ['Terminal', '#10231c', '#d8ffe9', '#5be49b', '#07130e', Mo, '4px', { '--w': 400 }], ['Poster', '#ffd21f', '#111111', '#111111', '#ffd21f', Im, '0px', { '--w': 400, '--tt': 'uppercase', '--ls': '0', '--g': '2fr 1fr 1fr' }],
  ['Gallery', '#ececec', '#222222', '#222222', '#ffffff', G, '0px', { '--al2': 'center', '--ai': 'center', '--w': 400 }], ['Ocean', '#0a3a5e', '#f1f9ff', '#7fd3ff', '#062338', Sa, '16px'],
  ['Clay', '#efc9b4', '#43190c', '#b03f1c', '#ffffff', G, '26px', { '--g': '1fr 2fr 1fr' }], ['Blueprint', '#1d49d8', '#ffffff', '#ffffff', '#1d49d8', Mo, '0px', { '--w': 400 }],
  ['Garden', '#dfeed6', '#17351c', '#2c7a3c', '#ffffff', Sa, '30px', { '--al2': 'center', '--ai': 'center' }], ['Mono', '#ffffff', '#000000', '#000000', '#ffffff', Sa, '0px', { '--g': '1fr', '--ls': '-.06em' }],
  ['Rose', '#5e1235', '#ffe6f0', '#ff8db8', '#3a0820', G, '99px', { '--r2': '18px' }]
];
const mock = $('mock');
$('sw').innerHTML = styles.map(s => `<button type="button" aria-label="${s[0]}" title="${s[0]}" style="background:linear-gradient(135deg,${s[1]} 50%,${s[3]} 50%)"></button>`).join('');
const dress = n => { const s = styles[n]; mock.style.cssText = ''; const v = { '--b': s[1], '--i': s[2], '--a': s[3], '--c': s[4], '--f': s[5], '--r': s[6], ...s[7] }; for (const k in v) mock.style.setProperty(k, v[k]); $('mName').textContent = `${s[0]}, style ${n + 1} of 11`; press($('sw'), $('sw').children[n]); };
$('sw').addEventListener('click', e => { const b = e.target.closest('button'); if (b) dress([...$('sw').children].indexOf(b)); });
mock.addEventListener('pointermove', e => { if (calm.matches || e.pointerType === 'touch') return; const r = mock.getBoundingClientRect(); mock.style.transform = `perspective(1100px) rotateY(${((e.clientX - r.left) / r.width - .5) * 7}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 7}deg)`; });
mock.addEventListener('pointerleave', () => { mock.style.transform = ''; });
dress(0);
$('dots').innerHTML = '<i></i>'.repeat(55);
$('runT').addEventListener('click', async e => { const b = e.target, d = [...$('dots').children]; b.disabled = true; d.forEach(i => i.className = 'w'); for (let i = 0; i < d.length; i++) { d[i].className = 'p'; $('tCount').textContent = `Running ${i + 1}`; await wait(34); d[i].className = ''; } $('tCount').textContent = '55+ automated tests'; b.disabled = false; });

/* ---------- MediCura roles ---------- */
const card = (a, b, c, k = '') => `<div class="cardx ${k}"><div><b>${a}</b><em>${b}</em></div><span>${c}</span></div>`;
const roles = {
  Patient: ['Books an appointment, reads prescriptions and orders medicine.', `<h3>My health</h3>${card('Appointment', 'Sunday, 10:30', 'Booked', 'k')}${card('Prescription', 'Two medicines', 'Open')}${card('Medicine order', '3 items', 'On the way')}${card('My records', 'Visits and notes', 'View')}`],
  Doctor: ['Sees the day ahead, opens a patient record and writes a prescription.', `<h3>Today's patients</h3>${card('10:30', 'First visit', 'Next', 'k')}${card('11:00', 'Follow-up', 'Waiting')}${card('11:30', 'Follow-up', 'Waiting')}${card('Write prescription', 'Digital, saved to the record', 'New')}`],
  Admin: ['Watches orders and reads sales reports built with SQL.', `<h3>Sales this week</h3><div class="cols">${[42, 58, 50, 76, 64, 92, 81].map(h => `<i style="height:${h}%"></i>`).join('')}</div>${card('Paid orders', 'Counted in every total', 'Report', 'k')}${card('Order status', 'Paid, pending, cancelled', 'View')}${card('Users', 'Patients and doctors', 'Manage')}`]
};
$('roles').innerHTML = Object.keys(roles).map(r => `<button type="button">${r}</button>`).join('');
const role = b => { const r = roles[b.textContent]; press($('roles'), b); $('roleTxt').textContent = r[0]; $('phone').innerHTML = `<div class="scr">${r[1]}</div>`; };
$('roles').addEventListener('click', e => { const b = e.target.closest('button'); if (b) role(b); });
role($('roles').firstChild);

/* ---------- Mars: the same ground, drawn as a view and as a map ---------- */
const mc = $('mars'), m2 = mc.getContext('2d');
const rocks = [[.1,.8,.055],[.24,.68,.03],[.4,.86,.075],[.55,.7,.034],[.66,.79,.05],[.79,.9,.09],[.9,.7,.036],[.33,.63,.018],[.72,.64,.02],[.48,.62,.014]];
function scene(w, h, map) {
  const poly = (f, y0, amp, k, ph) => { m2.beginPath(); m2.moveTo(0, h); for (let x = 0; x <= w + 8; x += 8) { const u = x / w; m2.lineTo(x, h * (y0 - amp * (Math.sin(u * k + ph) + .45 * Math.sin(u * k * 2.7 + ph * 2)))); } m2.lineTo(w, h); m2.fillStyle = f; m2.fill(); };
  const grad = (a, b, y0, y1) => { const g = m2.createLinearGradient(0, h * y0, 0, h * y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  m2.fillStyle = map ? '#f3efe9' : grad('#d9a27c', '#f3cfa6', 0, .5); m2.fillRect(0, 0, w, h);
  if (!map) { m2.fillStyle = '#fff3dc'; m2.beginPath(); m2.arc(w * .77, h * .17, h * .038, 0, 7); m2.fill(); poly('#c98a68', .42, .05, 7, 1); poly('#b0694a', .48, .045, 5, 3); }
  else { poly('#6f7f8f', .42, .05, 7, 1); poly('#6f7f8f', .48, .045, 5, 3); }
  poly(map ? '#c96f4a' : grad('#a4532f', '#7c3419', .5, 1), .56, .022, 6, 2);
  poly(map ? '#e6b566' : grad('#c67a4d', '#9d5230', .62, 1), .71, .035, 4.2, 4.4);
  poly(map ? '#c96f4a' : grad('#8f4222', '#5f2411', .75, 1), .87, .03, 5, .4);
  const slab = (x, y, s) => { m2.beginPath(); m2.ellipse(x * w, y * h, s * w, s * w * .2, -.05, 0, 7); m2.fill(); };
  m2.fillStyle = map ? '#6f7f8f' : '#b98767'; slab(.18, .92, .1); slab(.6, .95, .13); slab(.88, .8, .06);
  if (!map) { m2.strokeStyle = '#7c341955'; m2.lineWidth = 1.5; for (let i = 0; i < 9; i++) { m2.beginPath(); m2.moveTo(w * (.02 + i * .11), h * .755); m2.quadraticCurveTo(w * (.07 + i * .11), h * .735, w * (.12 + i * .11), h * .76); m2.stroke(); } }
  for (const [x, y, s] of rocks) {
    const X = x * w, Y = y * h, r = s * w * .75, p = [[-1, .3], [-.8, -.25], [-.25, -.72], [.35, -.62], [.85, -.12], [1, .32], [.3, .45], [-.5, .45]];
    if (!map) { m2.fillStyle = '#3d150a88'; m2.beginPath(); m2.ellipse(X - r * .5, Y + r * .4, r * 1.35, r * .2, 0, 0, 7); m2.fill(); }
    const path = q => { m2.beginPath(); q.forEach(([a, b], i) => m2[i ? 'lineTo' : 'moveTo'](X + a * r, Y + b * r)); m2.closePath(); m2.fill(); };
    m2.fillStyle = map ? '#1d1f23' : '#5b2a1b'; path(p);
    if (!map) { m2.fillStyle = '#a7664a'; path([[-.25, -.72], [.35, -.62], [.85, -.12], [.25, -.08]]); m2.fillStyle = '#7d4430'; path([[.25, -.08], [.85, -.12], [1, .32], [.3, .45]]); }
  }
}
function mars() {
  const d = Math.min(devicePixelRatio || 1, 2), w = mc.clientWidth, h = mc.clientHeight, x = w * $('wipe').value / 100; mc.width = w * d; mc.height = h * d; m2.setTransform(d, 0, 0, d, 0, 0);
  scene(w, h, false); m2.save(); m2.beginPath(); m2.rect(0, 0, x, h); m2.clip(); scene(w, h, true); m2.restore();
  m2.fillStyle = '#fff'; m2.fillRect(x - 2, 0, 4, h); m2.beginPath(); m2.arc(x, h * .36, 25, 0, 7); m2.fill();
  m2.strokeStyle = '#8f3d22'; m2.lineWidth = 3; m2.lineCap = m2.lineJoin = 'round'; for (const s of [-1, 1]) { m2.beginPath(); m2.moveTo(x + s * 6, h * .36 - 7); m2.lineTo(x + s * 13, h * .36); m2.lineTo(x + s * 6, h * .36 + 7); m2.stroke(); }
}
$('wipe').addEventListener('input', mars);
const marsWatch = new ResizeObserver(mars); marsWatch.observe(mc);

/* ---------- Skills tied to work ---------- */
const work = [
  { n: 'FolioNest', h: '#folionest', s: { React: 'Editor and live previews', 'Node.js': 'Express API', PostgreSQL: 'Accounts and cloud saves', JavaScript: 'Front end and API', Testing: '55+ API and browser tests', 'HTML and CSS': '11 responsive designs', 'CI/CD': 'GitHub Actions on each run' } },
  { n: 'Dhaka Tesla Pool', h: '#tesla', s: { React: 'Rider and driver screens', 'Node.js': 'Ride and fare API', PostgreSQL: 'Row locks for the last seat', JavaScript: 'Front end and API', Testing: 'Integration tests for races', 'HTML and CSS': 'Two dashboards', Docker: 'Runs the local database' } },
  { n: 'MediCura', h: '#medicura', s: { React: 'Three role-based portals', 'Node.js': 'Express API', MySQL: 'Sales reports in SQL', JavaScript: 'Front end and API', 'HTML and CSS': 'Portal screens' } },
  { n: 'BookHive', h: 'https://github.com/Zubaer-Habib-Sayham/BookHive', s: { PHP: 'Book search and sharing', MySQL: 'Books, members, credits', 'HTML and CSS': 'All pages' } },
  { n: 'Mars rover', h: '#rover', s: { Python: 'Data and training code', PyTorch: 'Attention U-Net' } },
  { n: 'Thesis', h: '#thesis', s: { Python: 'Training and evaluation', PyTorch: 'Swin Transformer V2' } }
];
const skills = ['React', 'Node.js', 'PostgreSQL', 'JavaScript', 'Testing', 'Python', 'PyTorch', 'MySQL', 'PHP', 'HTML and CSS', 'CI/CD', 'Docker'];
$('chips').innerHTML = skills.map(s => `<button type="button">${s}</button>`).join('');
$('proof').innerHTML = work.map(w => `<a href="${w.h}"${w.h[0] === '#' ? '' : ' target="_blank" rel="noopener"'}><b>${w.n}</b><span></span></a>`).join('');
const pick = b => { press($('chips'), b); [...$('proof').children].forEach((a, i) => { const t = work[i].s[b.textContent]; a.classList.toggle('on', !!t); a.lastChild.textContent = t || 'Not used here'; }); };
$('chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b); });
pick($('chips').children[2]);

/* ---------- Copy email, menu highlight, jump box ---------- */
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText('zubaersayhamcse1@gmail.com'); $('copied').textContent = 'Copied'; } catch { $('copied').textContent = 'Select the address to copy it'; } setTimeout(() => $('copied').textContent = 'Click to copy', 2400); });
const links = [...document.querySelectorAll('header nav a')];
const navWatch = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const at = ['research', 'thesis'].includes(e.target.id) ? '#research' : e.target.closest('#projects') ? '#work' : '#' + e.target.id; links.forEach(a => a.classList.toggle('on', a.hash === at)); } }), { rootMargin: '-45% 0px -50%' });
document.querySelectorAll('main section').forEach(s => navWatch.observe(s));
/* the project bar follows the page, and each name gets its marker stroke when it arrives */
const pbar = $('pbar'), strip = pbar.querySelector('div'), tabs = [...strip.children], homes = tabs.map(a => document.querySelector(a.hash));
let here = -1;
const follow = () => { const y = innerHeight * .45; let n = 0; homes.forEach((s, i) => { if (s.getBoundingClientRect().top < y) n = i; }); if (n === here) return; here = n;
  tabs.forEach((a, i) => { a.classList.toggle('on', i === n); i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
  strip.scrollTo({ left: tabs[n].offsetLeft - strip.offsetLeft - (strip.clientWidth - tabs[n].offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' }); };
addEventListener('scroll', follow, { passive: true }); addEventListener('resize', follow); follow();
const head = document.querySelector('body > header');
const headWatch = new ResizeObserver(() => document.documentElement.style.setProperty('--hh', head.offsetHeight + 'px')); headWatch.observe(head);
const inkWatch = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); inkWatch.unobserve(e.target); } }), { rootMargin: '0px 0px -18%' });
if (!calm.matches) document.querySelectorAll('.tag').forEach(t => { if (t.getBoundingClientRect().top > innerHeight) { t.classList.add('wait'); inkWatch.observe(t); } });
const places = [['Projects', '#work', 'work portfolio apps all'], ['Dhaka Tesla Pool', '#tesla', 'last seat ride database lock postgresql node react'], ['FolioNest', '#folionest', 'portfolio builder react express testing playwright vitest'], ['MediCura', '#medicura', 'healthcare hospital mysql react express'], ['Mars rover', '#rover', 'pytorch vision segmentation python machine learning ai'], ['Cancer Detection', '#thesis', 'thesis swin transformer pytorch research ai machine learning'], ['Skills', '#skills', 'react node python php docker'], ['About me', '#about', 'education cgpa brac university teaching tutor'], ['Contact', '#contact', 'email hire linkedin'], ['Download CV', 'assets/Zubaer_Habib_Sayham_CV.pdf', 'resume pdf'], ['GitHub', 'https://github.com/Zubaer-Habib-Sayham', 'code source'], ['LinkedIn', 'https://www.linkedin.com/in/zubaer-habib-sayham-44272333b/', 'profile']];
let cur = 0;
const list = () => { const q = $('q').value.toLowerCase().trim(), f = places.filter(p => (p[0] + ' ' + p[2]).toLowerCase().includes(q)); cur = Math.max(0, Math.min(cur, f.length - 1)); $('hits').innerHTML = f.length ? f.map((p, i) => `<li${i === cur ? ' class="on"' : ''}><a href="${p[1]}"><span>${p[0]}</span></a></li>`).join('') : '<li><a href="#contact"><span>Nothing found. Ask me directly</span></a></li>'; };
const open = () => { $('q').value = ''; cur = 0; list(); $('pal').showModal(); $('q').focus(); };
$('openPal').addEventListener('click', open);
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('pal').open ? $('pal').close() : open(); } });
$('q').addEventListener('input', () => { cur = 0; list(); });
$('q').addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur += e.key === 'ArrowDown' ? 1 : -1; list(); } if (e.key === 'Enter') { e.preventDefault(); $('hits').querySelector('.on a, a')?.click(); } });
$('pal').addEventListener('click', e => { if (e.target === $('pal') || e.target.closest('a')) $('pal').close(); });
}
