#!/usr/bin/env node
/* Shape Shifter! chemistry check: node tools/check.js
   Loads molecules.js and the CORE block of index.html (between CORE-START and CORE-END) in Node and recomputes, with its own tables:
   1. molecules.js still matches Lewis Structure Studio's bank (rebuilds it from ../lewisstructures/index.html when that clone is there)
   2. every molecule's stored structure: valence total from group numbers (− charge adds, + takes away), electrons drawn = total,
      H duets, outer octets, center electrons (octet, B 6 / Be 4, or an expanded octet only in period 3+), formal charges add to the charge
   3. the central-atom rule picks the stored center for every molecule
   4. electron groups → electron group geometry, shape, ideal angle (own chart + angles measured from the 3-D directions)
   5. polarity: a bond-dipole vector sum along the 3-D directions vs SNAP vs Lewis Studio's polar flag
   6. judge(): the stored structure lands; octet alternatives land except in a strict level; every one-step change is caught with a reason
   7. the class recipe (single bonds → outer octets → leftovers on the center → double bonds if the center is short) builds an accepted
      structure for every octet molecule, and buildHint() leads a student from an empty build to a landing
   8. Shape Lock and Skill Check questions: the answer is a choice, choices are unique, every wrong choice has its own reason
   9. resonance counts, levels and lessons (3A levels stay within 4 electron groups; every id exists) */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const win = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'molecules.js'), 'utf8'))(win);
const core = html.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
const K = new Function('SS_MOLS', core + '\nreturn {LIKES,shareAtom,VAL,EN,enOf,MOL,VSEPR,HYB,groupsOf,vsKey,vsOf,valenceTotal,centerOf,judge,buildHint,slotsFor,snapPolar,resCount,lockQs,skillQ,SECTORS,SEC,sectorsFor,poolOf,coursePool,LESSONS,usedE,centerE,fcList,formOf,fmtF,countOpts,lpTotal};')(win.SS_MOLS);
let fails = 0, checks = 0; const bad = m => { fails++; if (fails < 80) console.log('  ✗ ' + m); }; const ok = (c, m) => { checks++; if (!c) bad(m); };
const MOLS = win.SS_MOLS;

console.log('1. molecules.js vs Lewis Structure Studio');
const lsFile = path.join(ROOT, '..', 'lewisstructures', 'index.html');
if (fs.existsSync(lsFile)) {
  const src = fs.readFileSync(lsFile, 'utf8'), a = src.indexOf('const ELEMENTS={};'), b = src.indexOf('const ORGANIC_VALENCE');
  const L = new Function('document', 'window', 'course', src.slice(a, b) + '\nreturn {BANK};')({getElementById: () => ({})}, {}, '3A');
  const by = {}; L.BANK.forEach(m => { by[m.id] = m; });
  for (const m of MOLS) { const x = by[m.id]; if (!x) { bad(`${m.id} is no longer in Lewis Studio`); continue; }
    const g = x.g; ok(g.atoms[0].s === m.c && g.atoms[0].lp === m.clp && (x.charge || 0) === m.q && x.formula === m.f, `${m.id}: center, charge or formula changed in Lewis Studio (rerun tools/build-data.js)`);
    ok(JSON.stringify(g.bonds.map(e => [g.atoms[e.b].s, e.order, g.atoms[e.b].lp])) === JSON.stringify(m.out), `${m.id}: outer atoms changed in Lewis Studio (rerun tools/build-data.js)`);
    ok((x.polar === undefined ? null : x.polar) === m.polar, `${m.id}: polar flag changed`); }
} else console.log('  (no lewisstructures clone next to this repo: skipped)');

console.log('2. Stored structures (own valence table from group numbers)');
const GRP = {H: 1, Be: 2, B: 13, C: 14, Si: 14, N: 15, P: 15, As: 15, Sb: 15, O: 16, S: 16, Se: 16, Te: 16, F: 17, Cl: 17, Br: 17, I: 17, Xe: 18};
const PER = {H: 1, Be: 2, B: 2, C: 2, N: 2, O: 2, F: 2, Si: 3, P: 3, S: 3, Cl: 3, As: 4, Se: 4, Br: 4, Sb: 5, Te: 5, I: 5, Xe: 5};
const ve = e => GRP[e] > 12 ? GRP[e] - 10 : GRP[e];
const used = new Set(K.SECTORS.flatMap(s => s.from ? [] : [...s.pool, ...(s.pool1A || [])]));
for (const m of MOLS) {
  const atoms = [m.c, ...m.out.map(o => o[0])], T = atoms.reduce((s, e) => s + ve(e), 0) - m.q;
  ok(K.valenceTotal(m) === T, `${m.id}: game valence ${K.valenceTotal(m)}, group numbers give ${T}`);
  const drawn = 2 * (m.clp + m.out.reduce((s, o) => s + o[1] + o[2], 0));
  ok(drawn === T, `${m.id}: structure has ${drawn} electrons, total is ${T}`);
  m.out.forEach(o => { const e = 2 * (o[1] + o[2]); ok(o[0] === 'H' ? e === 2 && o[1] === 1 : e === 8, `${m.id}: outer ${o[0]} has ${e} electrons`); });
  const ce = 2 * (m.clp + m.out.reduce((s, o) => s + o[1], 0));
  const okC = ce === 8 || (m.c === 'C' && m.q === 1 && ce === 6) || (m.c === 'B' && ce === 6) || (m.c === 'Be' && ce === 4) || (ce > 8 && PER[m.c] >= 3);
  ok(okC, `${m.id}: center ${m.c} has ${ce} electrons`);
  const fc = [ve(m.c) - 2 * m.clp - m.out.reduce((s, o) => s + o[1], 0), ...m.out.map(o => ve(o[0]) - 2 * o[2] - o[1])];
  ok(fc.reduce((s, x) => s + x, 0) === m.q, `${m.id}: formal charges add to ${fc.reduce((s, x) => s + x, 0)}, charge is ${m.q}`);
  (m.alt || []).forEach((f, j) => { const d = 2 * (f.clp + f.out.reduce((s, o) => s + o[1] + o[2], 0)); ok(d === T, `${m.id} alt ${j}: ${d} electrons`);
    f.out.forEach(o => ok(o[0] === 'H' || 2 * (o[1] + o[2]) === 8, `${m.id} alt ${j}: outer ${o[0]} not an octet`)); });
}

console.log('3. Central atom rule');
for (const id of used) { const m = K.MOL[id]; if (!m) continue; for (const c of ['3A', '1A']) ok(K.centerOf(m, c) === m.c, `${id} (${c}): rule picks ${K.centerOf(m, c)}, center is ${m.c}`); }

console.log('4. Groups, shapes and angles (own chart + 3-D angles)');
const CHART = {'2,0': ['Linear', 'Linear', 180], '3,0': ['Trigonal planar', 'Trigonal planar', 120], '3,1': ['Trigonal planar', 'Bent', '<120'], '4,0': ['Tetrahedral', 'Tetrahedral', 109.5], '4,1': ['Tetrahedral', 'Trigonal pyramidal', '<109.5'], '4,2': ['Tetrahedral', 'Bent', '<109.5'],
  '5,0': ['Trigonal bipyramidal', 'Trigonal bipyramidal', '90/120'], '5,1': ['Trigonal bipyramidal', 'Seesaw', '<90/<120'], '5,2': ['Trigonal bipyramidal', 'T-shaped', '<90'], '5,3': ['Trigonal bipyramidal', 'Linear', 180],
  '6,0': ['Octahedral', 'Octahedral', 90], '6,1': ['Octahedral', 'Square pyramidal', '<90'], '6,2': ['Octahedral', 'Square planar', 90]};
const t3 = 1 / Math.sqrt(3), s3 = Math.sqrt(3);
const VEC = {2: [[1, 0, 0], [-1, 0, 0]], 3: [[1, 0, 0], [-.5, s3 / 2, 0], [-.5, -s3 / 2, 0]], 4: [[t3, t3, t3], [t3, -t3, -t3], [-t3, t3, -t3], [-t3, -t3, t3]], 5: [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-.5, s3 / 2, 0], [-.5, -s3 / 2, 0]], 6: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]};
const kit = fs.readFileSync(path.join(ROOT, 'assets', 'kit3d.js'), 'utf8');
ok(/const VECTORS = \{2: \[\[1, 0, 0\], \[-1, 0, 0\]\]/.test(kit), 'kit3d.js VECTORS changed: recheck the lone-pair slots');
const ang = (a, b) => Math.round(Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * 1800 / Math.PI) / 10;
for (const id of used) { const m = K.MOL[id]; if (!m) continue; const k = (m.out.length + m.clp) + ',' + m.clp, c = CHART[k], v = K.vsOf(m);
  if (!c || !v) { bad(`${id}: no chart row for ${k}`); continue; }
  ok(v.eg === c[0] && v.shape === c[1], `${id}: game ${v.eg}/${v.shape}, chart ${c[0]}/${c[1]}`);
  const want = String(c[2]).replace('/', ' and ').replace(/(\d+(\.\d+)?)/g, '$1°');
  ok(v.angle === want, `${id}: angle ${v.angle}, chart ${want}`);
  const G = m.out.length + m.clp, sl = K.slotsFor(G, m.clp), bonds = VEC[G].filter((x, i) => !sl.pairs.includes(i)), angs = new Set();
  for (let i = 0; i < bonds.length; i++) for (let j = i + 1; j < bonds.length; j++) angs.add(ang(bonds[i], bonds[j]));
  const geo = [...angs].sort((a, b) => a - b), ideal = String(c[2]).replace(/</g, '').split('/').map(Number);
  ok(ideal.every(x => geo.includes(x)), `${id}: 3-D bond directions give ${geo.join(', ')}°, chart says ${c[2]}`);
  if (G === 5 && m.clp) ok(sl.pairs.every(i => i >= 2), `${id}: a lone pair is not equatorial`);
  if (G === 6 && m.clp === 2) ok(ang(VEC[6][sl.pairs[0]], VEC[6][sl.pairs[1]]) === 180, `${id}: the two lone pairs are not opposite`);
  ok(K.HYB[G] === ['', '', 'sp', 'sp²', 'sp³', 'sp³d', 'sp³d²'][G], `${id}: hybridization`); }

console.log('5. Polarity: dipole vector sum vs SNAP vs Lewis Studio');
for (const c of ['3A', '1A']) for (const id of K.coursePool(c)) { const m = K.MOL[id]; if (!m || !m.askPolar) continue;
  const G = m.out.length + m.clp, sl = K.slotsFor(G, m.clp), dirs = VEC[G].filter((x, i) => !sl.pairs.includes(i)), sum = [0, 0, 0];
  m.out.forEach((o, i) => { const d = K.enOf(o[0], c) - K.enOf(m.c, c); for (let k = 0; k < 3; k++) sum[k] += dirs[i][k] * d; });
  const lpDirs = VEC[G].filter((x, i) => sl.pairs.includes(i)), lpSum = [0, 0, 0]; lpDirs.forEach(d => { for (let k = 0; k < 3; k++) lpSum[k] += d[k]; });
  const net = Math.hypot(...sum) > .05 || Math.hypot(...lpSum) > .05, snap = K.snapPolar(m);
  ok(snap === m.polar, `${id} (${c}): SNAP says ${snap ? 'polar' : 'nonpolar'}, Lewis Studio says ${m.polar ? 'polar' : 'nonpolar'}`);
  ok(net === snap, `${id} (${c}): dipole sum says ${net ? 'polar' : 'nonpolar'}, SNAP says ${snap ? 'polar' : 'nonpolar'}`); }

console.log('6. judge(): right structures land, one-step changes are caught');
const toB = f => ({clp: f.clp, out: f.out.map(o => ({o: o[1], lp: o[2]}))});
for (const s of K.SECTORS) for (const c of ['3A', '1A']) { if (s.c && s.c !== c) continue; for (const id of K.poolOf(s, c)) { const m = K.MOL[id];
  const j = K.judge(m, toB(K.formOf(m)), c, !!s.strict); ok(j.ok, `${s.id} ${id} (${c}): the stored structure is refused: ${j.msg}`);
  (m.alt || []).forEach(f => { const ja = K.judge(m, toB(f), c, !!s.strict); ok(ja.ok === !s.strict, `${s.id} ${id}: alternative ${s.strict ? 'accepted in a strict level' : 'refused'} ${ja.msg || ''}`); if (s.strict) ok(ja.slip === 'fc', `${id}: strict alt slip ${ja.slip}`); });
  const B0 = toB(K.formOf(m)), tweaks = [];
  tweaks.push(['clp+', B => B.clp++], ['clp-', B => B.clp--]);
  m.out.forEach((o, i) => { tweaks.push(['lp+' + i, B => B.out[i].lp++], ['lp-' + i, B => B.out[i].lp--], ['o+' + i, B => B.out[i].o++], ['o-' + i, B => B.out[i].o--]); });
  for (const [name, f] of tweaks) { const B = JSON.parse(JSON.stringify(B0)); f(B); if (B.clp < 0 || B.out.some(x => x.lp < 0 || x.o < 0 || x.o > 3)) continue;
    const jj = K.judge(m, B, c, !!s.strict); ok(!jj.ok && jj.slip && jj.msg && !/undefined|NaN/.test(jj.msg), `${id} (${c}) ${name}: ${jj.ok ? 'wrongly accepted' : 'no reason'}`); }
  /* trading a lone pair for a bond keeps the electron count: still caught (octet, center or formal charge) */
  m.out.forEach((o, i) => { if (o[0] === 'H') return; const B = JSON.parse(JSON.stringify(B0)); if (B.out[i].lp && B.out[i].o < 3) { B.out[i].lp--; B.out[i].o++; if (B.clp) { B.clp--; } else return;
    const jj = K.judge(m, B, c, !!s.strict); ok(!jj.ok || [K.formOf(m), ...(m.alt || [])].some(f => JSON.stringify(toB(f)) === JSON.stringify(B)), `${id} (${c}) pair→bond ${i}: wrongly accepted`); } }); } }

console.log('7. Class recipe and the 💡 helper');
function recipe(m) { const T = K.valenceTotal(m), B = {clp: 0, out: m.out.map(() => ({o: 1, lp: 0}))}; let left = T - 2 * m.out.length;
  m.out.forEach((o, i) => { if (o[0] === 'H') return; const n = Math.min(3, left / 2); B.out[i].lp = n; left -= 2 * n; });
  B.clp = left / 2; left = 0; const target = m.c === 'B' ? 6 : m.c === 'Be' ? 4 : 8;
  let guard = 0; while (K.centerE(B) < target && guard++ < 4) { let i = -1; m.out.forEach((o, k) => { const x = B.out[k]; if (o[0] === 'H' || !x.lp || x.o >= Math.max(1, K.LIKES(o[0]))) return; if (i < 0 || x.o < B.out[i].o) i = k; }); if (i < 0) break; B.out[i].lp--; B.out[i].o++; }
  return B; }
for (const c of ['3A', '1A']) for (const s of K.sectorsFor(c)) { if (s.strict || s.from) continue; for (const id of K.poolOf(s, c)) { const m = K.MOL[id], B = recipe(m), j = K.judge(m, B, c, false);
  const expanded = K.centerE(K.formOf(m) && {clp: m.clp, out: m.out.map(o => ({o: o[1]}))}) > 8;
  ok(j.ok || (expanded && j.slip === 'fc'), `${id} (${c}): the class recipe builds a refused structure: ${j.msg}`); } }
function follow(m, c) { const B = {clp: 0, out: m.out.map(() => ({o: 0, lp: 0}))}; for (let step = 0; step < 60; step++) { const h = K.buildHint(m, B, c);
  if (/Looks complete/.test(h)) return K.judge(m, B, c, false);
  const atom = el => m.out.findIndex((o, i) => o[0] === el && (/Step 1/.test(h) ? !B.out[i].o : true));
  let mm;
  if ((mm = h.match(/Step 1: .*tap (\w+)\./))) B.out[atom(mm[1])].o = 1;
  else if ((mm = h.match(/Step 2: .*?\. (\w+) needs/))) { const i = m.out.findIndex((o, k) => o[0] === mm[1] && o[0] !== 'H' && 2 * (B.out[k].o + B.out[k].lp) < 8); B.out[i].lp++; }
  else if (/Step 3:/.test(h)) B.clp++;
  else if ((mm = h.match(/Erase a lone pair on (\w+)/))) { let i = -1; m.out.forEach((o, k) => { if (o[0] === mm[1] && B.out[k].lp && B.out[k].o < 3 && (i < 0 || B.out[k].o < B.out[i].o)) i = k; }); B.out[i].lp--; B.out[i].o++; }
  else if ((mm = h.match(/tap (\w+) with 🔗 again/))) { const i = m.out.findIndex((o, k) => o[0] === mm[1] && 2 * (B.out[k].o + B.out[k].lp) < 8); B.out[i].o++; }
  else return {ok: false, msg: 'stuck on hint: ' + h}; }
  return {ok: false, msg: 'too many steps'}; }
for (const c of ['3A', '1A']) for (const s of K.sectorsFor(c)) { if (s.strict || s.from) continue; for (const id of K.poolOf(s, c)) { const m = K.MOL[id], r = follow(m, c);
  ok(r.ok || r.slip === 'fc', `${id} (${c}): following the 💡 hints does not land: ${r.msg}`); } }

console.log('8. Shape Lock and Skill Check questions');
for (const c of ['3A', '1A']) for (const s of K.sectorsFor(c)) for (const id of K.poolOf(s, c)) { const m = K.MOL[id];
  for (let r = 0; r < 12; r++) for (const q of K.lockQs(m, c, s)) {
    ok(q.options.includes(q.answer), `${id} ${q.k}: answer "${q.answer}" not a choice`); ok(new Set(q.options).size === q.options.length, `${id} ${q.k}: repeated choice`);
    ok(q.options.length >= 2 && q.options.length <= 5, `${id} ${q.k}: ${q.options.length} choices`);
    q.options.forEach(o => { if (o !== q.answer) ok(q.whyNot[o] && !/undefined|NaN/.test(q.whyNot[o]), `${id} ${q.k}: no reason for "${o}"`); });
    ok(q.why && q.hint && !/undefined|NaN/.test(q.why), `${id} ${q.k}: missing why/hint`); }
  if (c === '3A') ok(K.groupsOf(m) <= 4, `${id}: more than 4 groups in a CHEM 3A level`); }
for (const c of ['3A', '1A']) for (const id of K.coursePool(c)) for (const kind of ['count', 'center', 'groups', 'lp', 'shape', 'angle', 'polar', 'hyb']) { const m = K.MOL[id];
  if (kind === 'polar' && !m.askPolar) continue; if (kind === 'hyb' && c !== '1A') continue; const q = K.skillQ(m, kind, c); if (!q) continue;
  ok(q.options.includes(q.answer) && new Set(q.options).size === q.options.length && q.options.length >= 2, `skill ${kind} ${id}: bad choices ${q.options}`);
  q.options.forEach(o => { if (o !== q.answer) ok(q.whyNot[o], `skill ${kind} ${id}: no reason for "${o}"`); });
  if (kind === 'count') ok(q.answer === String(K.valenceTotal(m)), `skill count ${id}`);
  if (kind === 'lp') ok(+q.answer === m.clp + m.out.reduce((s, o) => s + o[2], 0), `skill lp ${id}`); }

console.log('9. Resonance, levels and lessons');
for (const s of K.SECTORS) { (s.pool || []).concat(s.pool1A || []).forEach(id => ok(K.MOL[id], `${s.id}: unknown molecule ${id}`)); (s.from || []).forEach(x => ok(K.SEC[x], `${s.id}: unknown level ${x}`)); }
for (const id of K.SEC.res.pool) { const m = K.MOL[id], dbl = m.out.filter(o => o[1] > 1); ok(m.res && dbl.length === 1, `${id}: resonance molecule needs exactly one double bond`);
  const same = m.out.filter(o => o[0] === dbl[0][0]).length; ok(K.resCount(m) === same && m.res === same, `${id}: ${K.resCount(m)} resonance forms, ${same} identical atoms, Lewis Studio ${m.res}`); }
for (const l of K.LESSONS) ok(K.SEC[l.s] && (!K.SEC[l.s].c || K.SEC[l.s].c === l.c), `lesson ${l.id}: level ${l.s}`);
ok(K.coursePool('3A').length >= 40 && K.coursePool('1A').length >= 80, `pool sizes ${K.coursePool('3A').length} / ${K.coursePool('1A').length}`);
for (const id of used) { const m = K.MOL[id]; if (m.reason && m.askPolar) { const shp = K.vsOf(m).shape.toLowerCase(); const wrongShape = ['trigonal planar', 'tetrahedral', 'bent', 'linear', 'trigonal pyramidal'].filter(x => x !== shp && new RegExp('\\b' + x + '\\b').test(m.reason.toLowerCase()) && !shp.includes(x));
  if (wrongShape.length) console.log(`  note: ${id} reason mentions ${wrongShape.join(', ')} (shape is ${shp}); the game shows its own SNAP reason instead`); } }

console.log(`\n${fails ? '✗ ' + fails + ' failed' : '✓ all passed'} (${checks} checks, ${used.size} molecules in levels, ${MOLS.length} in molecules.js)`);
process.exit(fails ? 1 : 0);
