/* Glycodex – Startseite: Seitenlogik (Thema, Menüs, Kontakt-Hinweis, Körperkarte zum Ausprobieren).
   Sprachabhängige Texte kommen aus <script id="gx-t"> (src/texte/start.json), siehe GX.t(). */
/* Körperkarte zum Ausprobieren: Modell und Regeln wie in der Glycodex-App (Stand App-PR #13), mit erfundenen Testdaten.
   T: Texte der Sprache (GX.t('bm')). Beschreibt Stellen und Abstände, empfiehlt keine Therapie. */
function gxBodyLib(T) {
const rad = (d) => d * Math.PI / 180, deg = (r) => r * 180 / Math.PI;
const normDeg = (d) => ((d + 180) % 360 + 360) % 360 - 180;
const fx = (n) => n.toFixed(1);
const f1 = (n) => n.toFixed(1).replace('.', T.dec || ',');
const fill = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (o[k] == null ? '' : o[k]));
const MODELS = {
belly: { top: 46, h: 210, k: 0.22, Hcm: 30, br: 0.7, a: (y) => 104 * (0.98 - 0.13 * Math.exp(-(((y - 0.32) / 0.24) ** 2)) + 0.12 * y * y), circ: 90, refY: 0.35, navel: { p: 0, y: 0.67 } },
arm: { top: 34, h: 236, k: 0.16, Hcm: 22, br: 0.92, a: (y) => 50 * (1.12 - 0.3 * y + 0.08 * Math.sin(Math.PI * y)), circ: 30, refY: 0.5 }
};
const CX = 160;
const proj = (M, p, y, th) => {
const a = M.a(y), b = a * M.br, px = a * Math.sin(rad(p)), pz = b * Math.cos(rad(p)), t = rad(th);
const X = px * Math.cos(t) - pz * Math.sin(t), Z = px * Math.sin(t) + pz * Math.cos(t);
return { x: CX + X, y: M.top + y * M.h + M.k * Z, z: Z };
};
const inv = (M, sx, sy, th) => {
let y = (sy - M.top) / M.h, p = 0;
for (let it = 0; it < 4; it++) {
const yc = Math.max(0, Math.min(1, y)), a = M.a(yc), b = a * M.br, t = rad(th);
const R = Math.hypot(a * Math.cos(t), b * Math.sin(t)), d = Math.atan2(b * Math.sin(t), a * Math.cos(t)), u = (sx - CX) / R;
if (Math.abs(u) > 1) return null;
const c1 = deg(d + Math.asin(u)), c2 = deg(d + Math.PI - Math.asin(u));
p = proj(M, c1, yc, th).z >= proj(M, c2, yc, th).z ? c1 : c2;
y = (sy - M.top - M.k * proj(M, p, yc, th).z) / M.h;
}
if (y < -0.02 || y > 1.02) return null;
return { p: Math.round(normDeg(p)), y: Math.round(Math.max(0, Math.min(1, y)) * 100) / 100 };
};
const perim = (M, y) => { const a = M.a(y), b = a * M.br; return 2 * Math.PI * Math.sqrt((a * a + b * b) / 2); };
const cmPerDeg = (M, y) => M.circ * (perim(M, y) / perim(M, M.refY)) / 360;
const same = (h, s) => (h.m || 'belly') === (s.m || 'belly') && (h.limb || '') === (s.limb || '');
const siteDist = (s1, s2) => {
if (!same(s1, s2)) return Infinity;
const M = MODELS[s1.m || 'belly'], y = (s1.y + s2.y) / 2;
return Math.hypot(Math.abs(normDeg(s1.p - s2.p)) * cmPerDeg(M, y), Math.abs(s1.y - s2.y) * M.Hcm);
};
// Bereich einer Stelle: Name ohne Höhe (für „verschiedene Bereiche“) und mit Höhe (zum Anzeigen)
const N = T.names || {};
const siteParts = (s) => {
const p = s.p, ap = Math.abs(p), lvl = s.y < 0.34 ? 0 : s.y < 0.67 ? 1 : 2;
if ((s.m || 'belly') === 'arm') {
const outer = s.limb === 'R' ? p < 0 : p > 0, face = ap >= 120 ? 'back' : ap <= 60 ? 'front' : outer ? 'out' : 'in';
return { area: 'arm-' + face + lvl, text: fill(N.arm, { s: (N.armSide || N.side)[s.limb === 'R' ? 'r' : 'l'], face: N.face[face] }), lvl };
}
const sd = N.side[p > 0 ? 'l' : 'r'];
let a = ap <= 22 ? 'mid' : ap <= 68 ? 'side' : ap <= 112 ? 'waist' : ap <= 162 ? (s.y >= 0.6 ? 'butt' : 'back') : 'spine';
const key = a === 'mid' || a === 'spine' ? a : a + (p > 0 ? 'L' : 'R');
return { area: key, text: fill(N.belly[a], { s: sd }), lvl: a === 'butt' || a === 'spine' ? 1 : lvl };
};
const siteName = (s) => { const q = siteParts(s); return q.text + (q.lvl === 1 ? '' : fill(N.lvlFmt, { l: N.lvl[q.lvl] })); };
// Erfundene Testdaten: Alter in Tagen
const SITES = [
{ kind: 'cath', m: 'belly', p: 40, y: 0.6, age: 1 },
{ kind: 'cath', m: 'belly', p: -46, y: 0.56, age: 4 },
{ kind: 'cath', m: 'belly', p: 74, y: 0.74, age: 7 },
{ kind: 'cath', m: 'belly', p: -30, y: 0.84, age: 10 },
{ kind: 'cath', m: 'belly', p: -84, y: 0.66, age: 16 },
{ kind: 'cath', m: 'belly', p: 56, y: 0.4, age: 22 },
{ kind: 'cath', m: 'belly', p: -58, y: 0.36, age: 27 },
{ kind: 'sensor', m: 'belly', p: -104, y: 0.46, age: 3 },
{ kind: 'sensor', m: 'arm', limb: 'L', p: 168, y: 0.46, age: 2 },
{ kind: 'sensor', m: 'arm', limb: 'L', p: -150, y: 0.6, age: 12 },
{ kind: 'sensor', m: 'arm', limb: 'L', p: 142, y: 0.34, age: 24 },
{ kind: 'sensor', m: 'arm', limb: 'R', p: -168, y: 0.5, age: 6 },
{ kind: 'sensor', m: 'arm', limb: 'R', p: 150, y: 0.64, age: 18 }
];
const SITE_MIN = 3, NAVEL_CM = 5, SITE_DAYS = 30, DEV_GAP = 8;
const other = (k) => (k === 'cath' ? 'sensor' : 'cath'), devDays = (k) => (k === 'cath' ? 4 : 11);
const navelDist = (s) => siteDist({ m: 'belly', p: 0, y: 0.67 }, Object.assign({}, s, { m: 'belly', limb: '' }));
// Mehrzahl: T.agoForms [eins, wenige, viele] für slawische Sprachen, sonst T.ago
const plural = (n, f) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? f[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? f[1] : f[2]; };
const agoTxt = (d) => (d < 1 ? T.today : d < 2 ? T.yesterday : fill(T.agoForms ? plural(Math.floor(d), T.agoForms) : T.ago, { n: Math.floor(d) }));
const activeOther = (kind, spot) => SITES.filter((h) => h.kind === other(kind) && same(h, spot) && h.age <= devDays(other(kind)));
const check = (kind, s) => {
const hist = SITES.filter((h) => h.age <= SITE_DAYS && same(h, s)), out = [];
const near = hist.filter((h) => h.kind === kind).map((h) => ({ h, d: siteDist(h, s) })).sort((a, b) => a.d - b.d)[0];
if (near && near.d < SITE_MIN) out.push(fill(T.w.near, { d: f1(near.d), ago: agoTxt(near.h.age) }));
const act = activeOther(kind, s).map((h) => ({ h, d: siteDist(h, s) })).sort((a, b) => a.d - b.d)[0];
if (act && act.d < DEV_GAP) out.push(fill(T.w.dev, { d: f1(act.d), other: T.kind[other(kind)], gap: DEV_GAP }));
if ((s.m || 'belly') === 'belly') { const nv = navelDist(s); if (nv < NAVEL_CM) out.push(fill(T.w.navel, { d: f1(nv) })); if (Math.abs(s.p) > 162) out.push(T.w.spine); }
else if (kind === 'sensor' && Math.abs(s.p) < 115) out.push(T.w.armBack);
return { warn: out, near };
};
// Bis zu drei Vorschläge in verschiedenen Bereichen: länger nicht genutzt, genug Abstand, nah an den üblichen Stellen.
const memo = {};
const suggest = (kind, m, limb) => {
const k = kind + m + limb; if (memo[k]) return memo[k];
const spot = { m, limb }, isArm = m === 'arm';
const mine = SITES.filter((h) => h.kind === kind && same(h, spot)), recent = mine.filter((h) => h.age <= SITE_DAYS), act = activeOther(kind, spot), cands = [];
const span = isArm ? 180 : Math.min(162, Math.max(75, ...mine.map((h) => Math.abs(h.p) + 15)));
for (let p = -span; p <= span; p += 5) for (let y = isArm ? 0.3 : 0.2; y <= (isArm ? 0.74 : 0.92) + 1e-9; y += 0.04) {
if (isArm && Math.abs(p) < 125) continue;
const s = { m, limb, p, y: Math.round(y * 100) / 100 };
if (!isArm && navelDist(s) < NAVEL_CM + 2) continue;
if (act.some((h) => siteDist(h, s) < DEV_GAP)) continue;
let eff = SITE_DAYS, dn = 99, last = null;
for (const h of recent) { const d = siteDist(h, s); if (d < dn) dn = d; eff = Math.min(eff, h.age + Math.max(0, d - SITE_MIN) * 3); if (d < 4 && (last === null || h.age < last)) last = h.age; }
if (dn < SITE_MIN) continue;
let fam = 0; for (const h of mine) fam += Math.exp(-((siteDist(h, s) / 6) ** 2));
cands.push(Object.assign(s, { sc: eff + Math.min(fam, 3) * 2, dn, last, area: siteParts(s).area }));
}
cands.sort((a, b) => b.sc - a.sc);
const out = [];
for (const pass of [true, false]) for (const c of cands) {
if (out.length >= 3) break;
if (out.indexOf(c) >= 0 || !out.every((o) => siteDist(o, c) >= 7 && (!pass || o.area !== c.area))) continue;
out.push(c);
}
out.sort((a, b) => b.sc - a.sc);
out.forEach((c) => { c.why = [c.last === null ? fill(T.free, { n: SITE_DAYS }) : fill(T.last, { ago: agoTxt(c.last) }), fill(T.nearest, { d: f1(Math.min(c.dn, 99)) })].join(' · '); });
return (memo[k] = out);
};
const viewName = (th) => { const a = normDeg(th); return T.views[Math.abs(a) <= 30 ? 'front' : Math.abs(a) >= 150 ? 'back' : a > 0 ? 'left' : 'right']; };
const ellD = (cx, cy, rx, ry) => 'M' + fx(cx - rx) + ' ' + fx(cy) + 'A' + fx(rx) + ' ' + fx(ry) + ' 0 1 0 ' + fx(cx + rx) + ' ' + fx(cy) + 'A' + fx(rx) + ' ' + fx(ry) + ' 0 1 0 ' + fx(cx - rx) + ' ' + fx(cy) + 'Z';
const rrD = (x, y, w, h, r) => {
r = Math.min(r, w / 2, h / 2);
return 'M' + fx(x + r) + ' ' + fx(y) + 'H' + fx(x + w - r) + 'A' + fx(r) + ' ' + fx(r) + ' 0 0 1 ' + fx(x + w) + ' ' + fx(y + r) + 'V' + fx(y + h - r) + 'A' + fx(r) + ' ' + fx(r) + ' 0 0 1 ' + fx(x + w - r) + ' ' + fx(y + h) + 'H' + fx(x + r) + 'A' + fx(r) + ' ' + fx(r) + ' 0 0 1 ' + fx(x) + ' ' + fx(y + h - r) + 'V' + fx(y + r) + 'A' + fx(r) + ' ' + fx(r) + ' 0 0 1 ' + fx(x + r) + ' ' + fx(y) + 'Z';
};
const render = (mName, limb, th, sel, kind) => {
const M = MODELS[mName], P = (p, y) => proj(M, p, y, th), ys = [];
for (let y = 0; y <= 1.0001; y += 0.05) ys.push(Math.round(y * 100) / 100);
const edge = (y, s) => { const a = M.a(y), b = a * M.br, t = rad(th), d = Math.atan2(b * Math.sin(t), a * Math.cos(t)); return P(deg(d + s * Math.PI / 2), y); };
const arc = (y, front) => { const pts = []; for (let p = -180; p <= 180; p += 6) { const q = P(p, y); if (front ? q.z >= 0 : q.z <= 0) pts.push(q); } return pts.sort((a, b) => a.x - b.x); };
const R = ys.map((y) => edge(y, 1)), L = ys.map((y) => edge(y, -1));
const outline = [].concat(R, arc(1, true).reverse(), L.slice().reverse(), arc(0, false)).map((q, i) => (i ? 'L' : 'M') + fx(q.x) + ' ' + fx(q.y)).join('') + 'Z';
const line = (pts) => { let d = '', on = false; for (const pr of pts) { const q = P(pr[0], pr[1]); if (q.z > 2) { d += (on ? 'L' : 'M') + fx(q.x) + ' ' + fx(q.y); on = true; } else on = false; } return d; };
let grid = '';
for (let p = -150; p < 180; p += 30) grid += line(ys.map((y) => [p, y]));
for (const y of [0.25, 0.5, 0.75]) { const pts = []; for (let p = -180; p <= 180; p += 5) pts.push([p, y]); grid += line(pts); }
const spine = line(ys.map((y) => [-180, y]));
const ring = (c, rcm) => { let d = '', on = false; for (let i = 0; i <= 36; i++) { const an = i / 36 * 2 * Math.PI, p = c.p + Math.cos(an) * rcm / cmPerDeg(M, c.y), y = c.y + Math.sin(an) * rcm / M.Hcm, q = P(p, y); if (q.z > 0) { d += (on ? 'L' : 'M') + fx(q.x) + ' ' + fx(q.y); on = true; } else on = false; } return d; };
let marks = '', zone = '', navelRing = '', navel = '';
if (mName === 'belly') {
const rib = []; for (let p = -75; p <= 75; p += 5) rib.push([p, 0.02 + 0.13 * (1 - Math.abs(p) / 75)]); marks += line(rib);
for (const s of [-1, 1]) { const q = P(s * 62, 0.86); if (q.z > 4) marks += 'M' + fx(q.x - 7) + ' ' + fx(q.y - 3) + 'q7 -6 14 0'; }
const nq = P(0, 0.67);
if (nq.z > 3) { const f = nq.z / (M.a(0.67) * M.br); navelRing = ring({ p: 0, y: 0.67 }, NAVEL_CM); navel = ellD(nq.x, nq.y, 3.2 * Math.max(0.25, f), 2.6); }
} else {
const el = P(180, 0.98); if (el.z > 2) marks += 'M' + fx(el.x - 9) + ' ' + fx(el.y - 4) + 'q9 8 18 0';
const zp = []; for (let p = 115; p <= 245; p += 5) zp.push([normDeg(p), 0.22]); for (let p = 245; p >= 115; p -= 5) zp.push([normDeg(p), 0.8]);
const vis = zp.map((pr) => P(pr[0], pr[1])).filter((q) => q.z > 0);
if (vis.length > 3) { const top = vis.filter((q, i) => i < vis.length / 2), bot = vis.filter((q, i) => i >= vis.length / 2); zone = [].concat(top, bot).map((q, i) => (i ? 'L' : 'M') + fx(q.x) + ' ' + fx(q.y)).join('') + 'Z'; }
}
// Frühere Stellen: Form = Gerät (Kreis Katheter, Quadrat Sensor), Füllung = Alter (voll bis 3 Tage, halb 4–13, Ring 14–30)
const ringD = ['', ''], cathD = ['', '', ''], sensD = ['', '', ''], spot = { m: mName, limb };
for (const h of SITES) {
if (h.age > SITE_DAYS || !same(h, spot)) continue;
const q = P(h.p, h.y); if (q.z <= 0) continue;
const b = h.age < 4 ? 0 : h.age < 14 ? 1 : 2, f = Math.max(0.35, q.z / (M.a(h.y) * M.br)), r = 5.5;
if (h.kind === kind && b < 2) ringD[b] += ring(h, SITE_MIN);
if (h.kind === 'sensor') sensD[b] += rrD(q.x - r * f, q.y - r, 2 * r * f, 2 * r, r * 0.35);
else cathD[b] += ellD(q.x, q.y, r * f, r);
}
const sugs = sel ? [] : suggest(kind, mName, limb).map((s) => { const q = P(s.p, s.y); return q.z > 0 ? { x: fx(q.x), y: fx(q.y) } : null; });
let selRing = '', selDot = '';
if (sel) { const q = P(sel.p, sel.y); if (q.z > 0) { selRing = ring(sel, SITE_MIN); selDot = ellD(q.x, q.y, 7, 7); } }
return { outline, grid, spine, marks, zone, navelRing, navel, ringD, cathD, sensD, sugs, selRing, selDot, view: viewName(th) };
};
return { MODELS, inv, render, check, siteName, suggest, normDeg, f1, fill };
}

class Component extends DCLogic {
componentDidMount() {
let t = null;
try { t = window.localStorage.getItem('glycodex-theme'); } catch (e) {}
this.setState({ ready: true, theme: (t === 'light' || t === 'dark') ? t : 'auto' });
try {
this._mq = window.matchMedia('(prefers-color-scheme: dark)');
this._mqh = () => this.forceUpdate();
this._mq.addEventListener('change', this._mqh);
} catch (e) {}
this._timer = setTimeout(() => this.observe(), 30);
}
componentWillUnmount() {
try { if (this._mq) this._mq.removeEventListener('change', this._mqh); } catch (e) {}
if (this._io) this._io.disconnect();
clearTimeout(this._timer);
}
observe() {
const root = this._root;
if (!root) return;
const els = Array.prototype.slice.call(root.querySelectorAll('.rv'));
if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
this._io = new IntersectionObserver((entries) => {
entries.forEach((en) => {
if (en.isIntersecting) { en.target.classList.add('in'); this._io.unobserve(en.target); }
});
}, { threshold: 0.12 });
els.forEach((el) => this._io.observe(el));
}
bmLib() {
if (!this._bmLib) this._bmLib = gxBodyLib(GX.t('bm') || {});
return this._bmLib;
}
bmCtx() {
const s = this.state || {};
const mode = s.bmMode || 'belly';
const mName = mode === 'belly' ? 'belly' : 'arm', limb = mode === 'armL' ? 'L' : mode === 'armR' ? 'R' : '';
const th = (s.bmTh && s.bmTh[mode] !== undefined) ? s.bmTh[mode] : (mName === 'arm' ? 180 : 0);
const sel = (s.bmSel && s.bmSel[mode]) || null;
return { mode, mName, limb, th, sel, kind: mName === 'arm' ? 'sensor' : 'cath' };
}
bmSetTh(th) {
const c = this.bmCtx(), s = this.state || {};
this.setState({ bmTh: Object.assign({}, s.bmTh || {}, { [c.mode]: th }) });
}
bmSetSel(sel) {
const c = this.bmCtx(), s = this.state || {};
this.setState({ bmSel: Object.assign({}, s.bmSel || {}, { [c.mode]: sel }) });
}
bmTurn(to) {
const L = this.bmLib(), c = this.bmCtx(), from = c.th, d = L.normDeg(to - from);
let calm = false;
try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (x) {}
if (calm) { this.bmSetTh(from + d); return; }
const t0 = performance.now();
const step = (now) => { const k = Math.min(1, (now - t0) / 350), e = 1 - Math.pow(1 - k, 3); this.bmSetTh(from + d * e); if (k < 1) requestAnimationFrame(step); };
requestAnimationFrame(step);
}
bmVals() {
const L = this.bmLib(), T = GX.t('bm') || {}, c = this.bmCtx();
const r = L.render(c.mName, c.limb, c.th, c.sel, c.kind);
const spot = { m: c.mName, limb: c.limb };
const chk = c.sel ? L.check(c.kind, Object.assign({}, spot, c.sel)) : null;
const sugs = c.sel ? [] : L.suggest(c.kind, c.mName, c.limb);
const pt = (e) => { const b = e.currentTarget.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * 320, y: (e.clientY - b.top) / b.height * 300, ppu: b.width / 320 }; };
const modes = [['belly', 0], ['armL', 1], ['armR', 2]].map((m) => ({
n: (T.modes || [])[m[1]], cls: 'ap-segb' + (c.mode === m[0] ? ' on' : ''), pressed: c.mode === m[0] ? 'true' : 'false',
pick: () => this.setState({ bmMode: m[0] })
}));
const ROT = [0, 90, 180, -90], near = ROT.reduce((b, a) => (Math.abs(L.normDeg(c.th - a)) < Math.abs(L.normDeg(c.th - b)) ? a : b));
const turns = ROT.map((a, i) => ({ n: (T.turns || [])[i], cls: 'ap-segb' + (a === near ? ' on' : ''), pressed: a === near ? 'true' : 'false', go: () => this.bmTurn(a) }));
const sugRows = [0, 1, 2].map((i) => {
const g = sugs[i], m = r.sugs[i];
return {
on: !!g, num: String(i + 1), name: g ? L.siteName(Object.assign({}, spot, g)) : '', why: g ? g.why : '',
mark: !!(g && m), x: m ? m.x : '0', y: m ? m.y : '0',
take: () => { if (g) { this.bmSetSel({ p: g.p, y: g.y }); this.bmTurn(g.p); } }
};
});
const selName = c.sel ? L.siteName(Object.assign({}, spot, c.sel)) : '';
return {
bmModes: modes,
bmTurns: turns,
bmLbl: T.lbl ? T.lbl[c.kind] : '',
bmView: r.view,
bmAria: L.fill(T.aria, { area: T.area ? T.area[c.mName] : '', view: r.view }) + (c.sel ? L.fill(T.ariaSel, { name: selName }) : ''),
bmMask: c.mName === 'arm' ? 'url(#bmask-a)' : 'url(#bmask-b)',
bmOutline: r.outline, bmGrid: r.grid, bmSpine: r.spine, bmMarks: r.marks, bmZone: r.zone,
bmNavelRing: r.navelRing, bmNavel: r.navel,
bmR0: r.ringD[0], bmR1: r.ringD[1],
bmC0: r.cathD[0], bmC1: r.cathD[1], bmC2: r.cathD[2],
bmS0: r.sensD[0], bmS1: r.sensD[1], bmS2: r.sensD[2],
bmSelRing: r.selRing, bmSelDot: r.selDot,
bmSugs: sugRows,
bmHasSugs: !c.sel && sugs.length > 0,
bmHint: T.hint ? T.hint[c.mName] : '',
bmOther: T.legOther ? T.legOther[c.kind === 'cath' ? 'sensor' : 'cath'] : '',
bmOtherCls: 'ap-li' + (c.kind === 'cath' ? ' sq' : '') + ' half',
bmHasSel: !!c.sel,
bmSelName: selName,
bmSelDist: chk && chk.near ? L.fill(T.selDist, { d: L.f1(chk.near.d) }) : '',
bmWarn: chk ? chk.warn.join(' ') : '',
bmHasWarn: !!(chk && chk.warn.length),
bmClear: () => this.bmSetSel(null),
bmDown: (e) => {
const p = pt(e);
this._bmDrag = { x: e.clientX, y: e.clientY, th: c.th, moved: false, ppu: p.ppu };
try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {}
},
bmMove: (e) => {
const d = this._bmDrag; if (!d) return;
const dx = e.clientX - d.x, dy = e.clientY - d.y;
if (!d.moved && Math.hypot(dx, dy) < 7) return;
d.moved = true;
const cc = this.bmCtx(), MM = L.MODELS[cc.mName];
this.bmSetTh(d.th - (dx / (MM.a(0.5) * d.ppu)) * 180 / Math.PI);
if (e.cancelable) e.preventDefault();
},
bmUp: (e) => {
const d = this._bmDrag; this._bmDrag = null;
if (!d || d.moved) return;
const cc = this.bmCtx(), MM = L.MODELS[cc.mName], p = pt(e), s = L.inv(MM, p.x, p.y, cc.th);
if (s) this.bmSetSel(s);
},
bmCancel: () => { this._bmDrag = null; }
};
}

renderVals() {
const s = this.state || {};
let dark = false;
if (s.theme === 'dark') dark = true;
else if (s.theme !== 'light') { try { dark = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) {} }
if (!this._rootRef) this._rootRef = (el) => { this._root = el; };
if (!this._panelRef) {
this._panelRef = (el) => {
if (!el) return;
let calm = false;
try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (x) {}
try { el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); } catch (x) {}
try { el.focus({ preventScroll: true }); } catch (x) {}
};
}
const open = !!s.menuOpen;
const mail = s.mail || null;
const sfx = GX.t('mailSuffix');
const subject = mail ? (mail.subj ? 'Glycodex – ' + mail.subj + sfx : 'Glycodex' + sfx) : '';
const ask = (subj, at) => (e) => {
this._trigger = e && e.currentTarget;
this.setState({ mail: { subj: subj, at: at } });
};
const closeMail = () => {
this.setState({ mail: null });
const tr = this._trigger;
if (tr && tr.focus) { try { tr.focus({ preventScroll: true }); } catch (x) {} }
};
return {
rootClass: 'gx' + (s.ready ? ' js' : ''),
theme: s.theme || 'auto',
isDark: dark,
isLight: !dark,
toggleTheme: () => {
const next = dark ? 'light' : 'dark';
try { window.localStorage.setItem('glycodex-theme', next); } catch (e) {}
this.setState({ theme: next });
},
rootRef: this._rootRef,
menuOpen: open,
menuClosed: !open,
menuExpanded: open ? 'true' : 'false',
toggleMenu: () => this.setState({ menuOpen: !open, langOpen: false }),
langOpen: !!s.langOpen,
langExpanded: s.langOpen ? 'true' : 'false',
toggleLang: () => this.setState({ langOpen: !s.langOpen, menuOpen: false }),
closeMenu: () => this.setState({ menuOpen: false }),
mailSubject: subject,
mailHref: 'mailto:lina.schroeder@autarkflow.de?subject=' + encodeURIComponent(subject),
phoneShown: !!s.phone,
phoneHidden: !s.phone,
showPhone: () => this.setState({ phone: true }),
telText: s.phone ? String.fromCharCode.apply(null, [43, 52, 57, 32, 49, 53, 54, 32, 51, 48, 48, 50, 54, 52, 53, 54]) : '',
telHref: s.phone ? 'tel:' + String.fromCharCode.apply(null, [43, 52, 57, 49, 53, 54, 51, 48, 48, 50, 54, 52, 53, 54]) : '',
...this.bmVals(),
askRueck: ask(GX.t('askRueck'), 'kontakt'),
askProfil: ask(GX.t('askProfil'), 'kontakt'),
askInfo: ask(GX.t('askInfo'), 'kontakt'),
askMail: ask('', 'kontakt'),
mailAt_kontakt: !!mail && mail.at === 'kontakt',
panelRef: this._panelRef,
panelKey: (e) => { if (e.key === 'Escape') closeMail(); },
closeMail: closeMail,
sendMail: () => this.setState({ mail: null })
};
}
}
GX.mount(Component);
