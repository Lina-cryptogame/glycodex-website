/* Körperkarte zum Ausprobieren (Startseite): statische Fassung erzeugen.
   Die Seite soll ohne JavaScript lesbar sein. Dieses Werkzeug rechnet die Startansicht (Bauch von vorne, nichts gewählt)
   mit derselben Logik wie src/js/start.js (gxBodyLib) und schreibt
   - das HTML der Karte in src/seiten/start.html zwischen <!--koerperkarte--> und <!--/koerperkarte-->
   - die Texte der Startansicht als start.200 bis start.226 in src/texte/start.json.
   Aufruf: node werkzeuge/koerperkarte.js, danach python3 werkzeuge/bauen.py */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'src/js/start.js'), 'utf8');
const libSrc = js.slice(js.indexOf('function gxBodyLib'), js.indexOf('\nclass Component'));
const gxBodyLib = new Function(libSrc + '\nreturn gxBodyLib;')();
const textsPath = path.join(root, 'src/texte/start.json');
const texts = JSON.parse(fs.readFileSync(textsPath, 'utf8'));
const LANGS = ['de', 'en', 'fr', 'uk'];
const bm = {}; for (const l of LANGS) bm[l] = JSON.parse(texts['start.199'][l]).bm;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Texte der Startansicht je Sprache
const keys = {};
const put = (n, f) => { const k = 'start.' + String(n).padStart(3, '0'); keys[k] = {}; for (const l of LANGS) keys[k][l] = esc(f(bm[l], l)); return '[[' + k + ']]'; };
const sugs = {}; for (const l of LANGS) { const L = gxBodyLib(bm[l]); sugs[l] = L.suggest('cath', 'belly', '').map((g) => ({ name: L.siteName(Object.assign({ m: 'belly', limb: '' }, g)), why: g.why })); }
const K = {
card: put(200, (t) => t.ariaCard), lbl: put(201, (t) => t.lbl.cath), view: put(202, (t) => t.views.front), ariaModes: put(203, (t) => t.ariaModes),
modes: [0, 1, 2].map((i) => put(204 + i, (t) => t.modes[i])),
aria: put(207, (t) => t.aria.replace('{area}', t.area.belly).replace('{view}', t.views.front)), ariaTurns: put(208, (t) => t.ariaTurns),
turns: [0, 1, 2, 3].map((i) => put(209 + i, (t) => t.turns[i])),
hint: put(213, (t) => t.hint.belly), sugHead: put(214, (t) => t.sugHead), take: put(215, (t) => t.take),
sug: [0, 1, 2].map((i) => ({ name: put(216 + i * 2, (t, l) => (sugs[l][i] || {}).name || ''), why: put(217 + i * 2, (t, l) => (sugs[l][i] || {}).why || '') })),
clear: put(222, (t) => t.clear), leg: [0, 1, 2].map((i) => put(223 + i, (t) => t.leg[i])), legOther: put(226, (t) => t.legOther.sensor)
};
// Startansicht (Pfade sind sprachunabhängig)
const L = gxBodyLib(bm.de), r = L.render('belly', '', 0, null, 'cath');
const b = (name, val, attrs) => `<path d="${val}" ${attrs} data-bind='{"d": "{{${name}}}"}'></path>`;
const ns = r.sugs.length;
const sugMarks = [0, 1, 2].map((i) => { const m = r.sugs[i]; return `<g data-for="bmSugs" data-as="s" data-i="${i}" data-if="s.mark"${m ? '' : ' hidden'}><circle cx="${m ? m.x : 0}" cy="${m ? m.y : 0}" r="12" fill="var(--card)" fill-opacity="0.75" stroke="var(--accent)" stroke-width="2" stroke-dasharray="4 3" data-bind='{"cx": "{{s.x}}", "cy": "{{s.y}}"}'></circle><text x="${m ? m.x : 0}" y="${m ? m.y : 0}" text-anchor="middle" dominant-baseline="central" font-size="11.5" font-weight="700" fill="var(--accent)" data-bind='{"x": "{{s.x}}", "y": "{{s.y}}"}'>${i + 1}</text></g>`; }).join('');
const svg = `<svg class="ap-svg" viewBox="0 0 320 300" role="img" aria-label="${K.aria}" data-bind='{"aria-label": "{{bmAria}}"}'><defs>`
+ `<linearGradient id="bsh" x1="0" x2="1"><stop offset="0" stop-color="var(--body-e)"></stop><stop offset="0.32" stop-color="var(--body-c)"></stop><stop offset="0.64" stop-color="var(--body-m)"></stop><stop offset="1" stop-color="var(--body-e)"></stop></linearGradient>`
+ `<linearGradient id="bao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--body-ao)"></stop><stop offset="0.22" stop-color="var(--body-ao)" stop-opacity="0"></stop><stop offset="0.8" stop-color="var(--body-ao)" stop-opacity="0"></stop><stop offset="1" stop-color="var(--body-ao)"></stop></linearGradient>`
+ `<linearGradient id="bfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"></stop><stop offset="0.07" stop-color="#fff"></stop><stop offset="0.94" stop-color="#fff"></stop><stop offset="1" stop-color="#fff" stop-opacity="0"></stop></linearGradient>`
+ `<mask id="bmask-b" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="300"><rect x="0" y="16" width="320" height="270" fill="url(#bfade)"></rect></mask>`
+ `<mask id="bmask-a" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="300"><rect x="0" y="4" width="320" height="296" fill="url(#bfade)"></rect></mask></defs>`
+ `<g mask="url(#bmask-b)" data-bind='{"mask": "{{bmMask}}"}'>`
+ b('bmOutline', r.outline, 'fill="url(#bsh)"') + b('bmOutline', r.outline, 'fill="url(#bao)" stroke="var(--body-line)" stroke-width="1.5"')
+ b('bmGrid', r.grid, 'fill="none" stroke="var(--ink-3)" stroke-width="0.6" opacity="0.35"')
+ b('bmSpine', r.spine, 'fill="none" stroke="var(--ink-3)" stroke-width="1.6" opacity="0.7" stroke-dasharray="4 3"')
+ b('bmMarks', r.marks, 'fill="none" stroke="var(--ink-2)" stroke-width="1.2" opacity="0.5"')
+ b('bmZone', r.zone, 'fill="var(--ink)" fill-opacity="0.05" stroke="var(--ink-2)" stroke-opacity="0.55" stroke-dasharray="3 3"') + '</g>'
+ b('bmNavelRing', r.navelRing, 'fill="var(--ink)" fill-opacity="0.05" stroke="var(--ink-2)" stroke-opacity="0.55" stroke-dasharray="3 3"')
+ b('bmNavel', r.navel, 'fill="var(--ink-2)" opacity="0.7"')
+ b('bmR0', r.ringD[0], 'fill="var(--ink)" fill-opacity="0.07"') + b('bmR1', r.ringD[1], 'fill="var(--ink)" fill-opacity="0.04"')
+ b('bmC2', r.cathD[2], 'fill="none" stroke="var(--ink-2)" stroke-width="1.5"') + b('bmS2', r.sensD[2], 'fill="none" stroke="var(--ink-2)" stroke-width="1.5"')
+ b('bmC1', r.cathD[1], 'fill="var(--ink)" fill-opacity="0.35" stroke="var(--ink)" stroke-width="1.6"') + b('bmS1', r.sensD[1], 'fill="var(--ink)" fill-opacity="0.35" stroke="var(--ink)" stroke-width="1.6"')
+ b('bmC0', r.cathD[0], 'fill="var(--ink)" stroke="var(--card)" stroke-width="1"') + b('bmS0', r.sensD[0], 'fill="var(--ink)" stroke="var(--card)" stroke-width="1"')
+ sugMarks
+ b('bmSelRing', r.selRing, 'fill="var(--accent)" fill-opacity="0.12" stroke="var(--accent)" stroke-opacity="0.6"')
+ b('bmSelDot', r.selDot, 'fill="var(--accent)" stroke="#ffffff" stroke-width="2"')
+ '</svg>';
const seg = (list, name, as, cls0) => list.map((txt, i) => `<button type="button" class="ap-segb${i === 0 ? ' on' : ''}" aria-pressed="${i === 0}" data-bind='{"class": "{{${as}.cls}}", "aria-pressed": "{{${as}.pressed}}", "#text": "{{${as}.n}}"}' data-on="click:${as}.${cls0}" data-for="${name}" data-as="${as}" data-i="${i}">${txt}</button>`).join('');
const sugRows = [0, 1, 2].map((i) => `<button type="button" class="ap-sug" data-for="bmSugs" data-as="s" data-i="${i}" data-if="s.on" data-on="click:s.take"${i < ns ? '' : ' hidden'}><span class="ap-n" aria-hidden="true">${i + 1}</span><span class="ap-sugt"><b data-bind='{"#text": "{{s.name}}"}'>${K.sug[i].name}</b><span data-bind='{"#text": "{{s.why}}"}'>${K.sug[i].why}</span></span><span class="ap-go">${K.take}</span></button>`).join('');
const html = `<div class="phone-live" aria-label="${K.card}"><div class="ap">`
+ `<div class="ap-row"><span class="ap-lbl" data-bind='{"#text": "{{bmLbl}}"}'>${K.lbl}</span><span class="ap-small" data-bind='{"#text": "{{bmView}}"}'>${K.view}</span></div>`
+ `<div class="ap-seg" role="group" aria-label="${K.ariaModes}">${seg(K.modes, 'bmModes', 'm', 'pick')}</div>`
+ `<div class="ap-wrap" data-on="pointerdown:bmDown pointermove:bmMove pointerup:bmUp pointercancel:bmCancel">${svg}</div>`
+ `<div class="ap-seg ap-turns" role="group" aria-label="${K.ariaTurns}">${seg(K.turns, 'bmTurns', 't', 'go')}</div>`
+ `<p class="ap-small ap-hint" data-bind='{"#text": "{{bmHint}}"}'>${K.hint}</p>`
+ `<div class="ap-info">`
+ `<div class="ap-row" data-if="bmHasSel" hidden><span class="ap-txt"><b data-bind='{"#text": "{{bmSelName}}"}'></b><span data-bind='{"#text": "{{bmSelDist}}"}'></span></span><button type="button" class="ap-btn" data-on="click:bmClear">${K.clear}</button></div>`
+ `<p class="ap-note" data-bind='{"#text": "{{bmWarn}}"}' data-if="bmHasSel&amp;bmHasWarn" hidden></p>`
+ `<div class="ap-sugs" data-if="bmHasSugs"><p class="ap-small">${K.sugHead}</p>${sugRows}</div>`
+ `<div class="ap-leg"><span><i class="ap-li"></i>${K.leg[0]}</span><span><i class="ap-li half"></i>${K.leg[1]}</span><span><i class="ap-li old"></i>${K.leg[2]}</span><span><i class="ap-li sq half" data-bind='{"class": "{{bmOtherCls}}"}'></i><span data-bind='{"#text": "{{bmOther}}"}'>${K.legOther}</span></span></div>`
+ `</div></div></div>`;

// Schreiben
const pagePath = path.join(root, 'src/seiten/start.html');
let page = fs.readFileSync(pagePath, 'utf8');
const A = '<!--koerperkarte-->', B = '<!--/koerperkarte-->';
if (page.indexOf(A) < 0) throw new Error('Markierung ' + A + ' fehlt in src/seiten/start.html');
page = page.slice(0, page.indexOf(A) + A.length) + html + page.slice(page.indexOf(B));
fs.writeFileSync(pagePath, page);
Object.assign(texts, keys);
fs.writeFileSync(textsPath, JSON.stringify(texts, null, 1));
console.log('Körperkarte geschrieben:', Object.keys(keys).length, 'Texte,', ns, 'Vorschläge');
