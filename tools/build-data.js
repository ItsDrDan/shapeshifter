#!/usr/bin/env node
/* Shape Shifter! data builder: node tools/build-data.js [path/to/lewisstructures/index.html]
   Copies every one-center ("star") molecule from Lewis Structure Studio's bank (BANK in lewisstructures/index.html)
   into molecules.js, so both games use the same structures, charges, polar flags and reasons.
   Default source: the lewisstructures clone next to this repo. Radicals (odd electrons) are left out: the game needs pairs.
   Rerun after Lewis Structure Studio changes a molecule; tools/check.js compares the two again. */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const file = process.argv[2] || path.join(__dirname, '..', '..', 'lewisstructures', 'index.html');
const src = fs.readFileSync(file, 'utf8');
const a = src.indexOf('const ELEMENTS={};'), b = src.indexOf('const ORGANIC_VALENCE');
if (a < 0 || b < 0) throw new Error('Could not find the BANK block in ' + file);
const K = new Function('document', 'window', 'course', src.slice(a, b) + '\nreturn {BANK};')({getElementById: () => ({})}, {}, '3A');
let commit = '';
try { commit = cp.execSync('git -C "' + path.dirname(file) + '" log -1 --format=%h', {encoding: 'utf8'}).trim(); } catch (e) {}
const form = g => ({clp: g.atoms[0].lp, out: g.bonds.map(x => [g.atoms[x.b].s, x.order, g.atoms[x.b].lp])});
const sig = f => f.clp + '|' + f.out.map(o => o.join(':')).sort().join(',');
const out = [];
for (const m of K.BANK) {
  const g = m.g;
  if (!(g.atoms.length > 2 && g.bonds.every(x => x.a === 0) && g.bonds.length === g.atoms.length - 1)) continue;
  if (g.atoms.some(x => x.u)) continue;                        // radical: odd electron
  const main = form(g), seen = new Set([sig(main)]), alt = [];
  for (const x of m.alternatives || []) { const f = form(x); if (!seen.has(sig(f))) { seen.add(sig(f)); alt.push(f); } }
  const rec = {id: m.id, name: m.name, f: m.formula, q: m.charge || 0, c: g.atoms[0].s, clp: main.clp, out: main.out};
  if (alt.length) rec.alt = alt;
  const forms = 1 + (m.alternatives || []).filter(x => !x.octet).length;   // resonance forms drawn by moving a double bond
  if ((m.tags || []).includes('resonance') || forms > 1) rec.res = forms;
  rec.polar = m.polar === undefined ? null : m.polar;
  rec.askPolar = (m.tags || []).includes('polarity') && m.polar !== null;
  if (m.reason) rec.reason = m.reason;
  if (m.note) rec.note = m.note.replace(/<[^>]+>/g, '');
  out.push(rec);
}
const head = `/* Shape Shifter! molecules: copied by tools/build-data.js from Lewis Structure Studio (lewisstructures${commit ? ' ' + commit : ''}, BANK),
   ${out.length} one-center molecules and ions. Do not edit by hand: change Lewis Structure Studio, then rerun the builder.
   c = central atom, clp = lone pairs on it, out = [element, bond order, lone pairs] for each outer atom,
   alt = other accepted structures (an octet form of an expanded-octet molecule), res = number of resonance forms,
   polar = molecule polar? (null: not asked, e.g. an ion), askPolar = Lewis Studio asks it. */
window.SS_MOLS = ${JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{')};
`;
fs.writeFileSync(path.join(__dirname, '..', 'molecules.js'), head);
console.log('wrote molecules.js:', out.length, 'molecules' + (commit ? ' from lewisstructures ' + commit : ''));
