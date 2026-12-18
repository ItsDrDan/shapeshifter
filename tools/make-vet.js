#!/usr/bin/env node
/* Builds vet.html: Dr. Dan's Study Hub vetting checklist. One deep link per mode, lesson, level,
   Skill Check question kind and 3-D shape, each with a tick box (ticks saved in that browser only).
   Run after adding a lesson or level:  node tools/make-vet.js
   Same page layout as buffertower/vet.html. */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const core = html.slice(html.indexOf('/*CORE-START*/'), html.indexOf('/*CORE-END*/'));
const win = {}; new Function('window', fs.readFileSync(path.join(root, 'molecules.js'), 'utf8'))(win);
const G = new Function('SS_MOLS', core + '\nreturn {SECTORS,LESSONS,MOL,sectorsFor,lessonsFor,poolOf,fmtF,vsOf,groupsOf};')(win.SS_MOLS);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = h => String(h).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const short = t => { t = plain(t); return t.length > 150 ? t.slice(0, 147).replace(/\s+\S*$/, '') + '…' : t; };
let k = 0;
const item = (q, title, note) => `<li><label><input type="checkbox" data-k="${++k}"><span><a href="./?mute=1&amp;${esc(q).replace(/&amp;amp;/g, '&amp;')}" target="_blank" rel="noopener">${title}</a>${note ? `<small>${note}</small>` : ''}</span></label></li>`;
const sec = (h, items) => `<section><h2>${h}</h2><ol>${items.join('')}</ol></section>`;
const amp = s => s.replace(/&/g, '&amp;');

const out = [];
/* modes */
const modes = [];
for (const c of ['3A', '1A']) {
  modes.push(item(amp(`course=${c}&mode=learn`), `🎓 Shape School menu (CHEM ${c})`, c === '3A' ? 'On a desktop (1100 px+): the night-sky launch pad with a spinning 3-D molecule. On a phone: lesson cards.' : 'Adds Expanded octets and Formal charge.'));
  modes.push(item(amp(`course=${c}&mode=drop`), `🎈 Drop Zone menu (CHEM ${c})`, c === '3A' ? '8 levels with ⭐⭐⭐. Desktop: route of levels + a pane with each level\'s molecules.' : '12 levels (adds Wide Load, Octa Tower, Formal Charge Court, Grand Shuffle).'));
  modes.push(item(amp(`course=${c}&mode=test`), `⏱️ Shape Test (CHEM ${c})`, c === '3A' ? '10 drops, faster fall, no hints; a wrong Shape Lock answer is shown, not retried.' : ''));
  modes.push(item(amp(`course=${c}&mode=check`), `📝 Skill Check (CHEM ${c})`, c === '3A' ? '10 test-style questions, one try each, every wrong choice explained.' : 'Adds hybridization.'));
}
modes.push(item('course=3A&amp;mode=fix', '🔁 Fix-it (CHEM 3A)', 'Shows "no missed molecules" until you miss one somewhere; then that molecule comes back here.'));
modes.push(item('course=3A', '🧭 Tour (CHEM 3A home)', 'Tap 🧭 Tour: 6–8 steps naming every mode and the build tools.'));
out.push(sec('Modes', modes));

/* lessons */
const L3 = G.lessonsFor('3A'), L1 = G.lessonsFor('1A');
out.push(sec('CHEM 3A · Shape School lessons', L3.map((l, i) => item(amp(`course=3A&mode=learn&level=${i + 1}`), `${i + 1}. ${l.t}`, short(l.txt)))));
out.push(sec('CHEM 1A · extra lessons', L1.map((l, i) => [l, i]).filter(([l]) => l.c === '1A').map(([l, i]) => item(amp(`course=1A&mode=learn&level=${i + 1}`), `${i + 1}. ${l.t}`, short(l.txt)))));

/* levels */
const S3 = G.sectorsFor('3A'), S1 = G.sectorsFor('1A');
const lvNote = (s, c) => { const p = G.poolOf(s, c); return `${s.d}. ${p.length} molecules: ${p.slice(0, 8).map(id => G.fmtF(G.MOL[id])).join(', ')}${p.length > 8 ? ', …' : ''}`; };
out.push(sec('CHEM 3A · Drop Zone levels', S3.map((s, i) => item(amp(`course=3A&mode=drop&level=${i + 1}`), `${s.i} ${i + 1}. ${s.t}`, lvNote(s, '3A')))));
out.push(sec('CHEM 1A · extra levels', S1.map((s, i) => [s, i]).filter(([s]) => s.c === '1A' || s.id === 'short').map(([s, i]) => item(amp(`course=1A&mode=drop&level=${i + 1}`), `${s.i} ${i + 1}. ${s.t}${s.id === 'short' ? ' (1A adds Be)' : ''}`, lvNote(s, '1A')))));

/* Skill Check question kinds */
const KINDS = [['count', 'How many valence electrons'], ['center', 'Which atom is central'], ['groups', 'How many electron groups'], ['lp', 'Lone pairs in the whole structure'], ['shape', 'Molecular shape'], ['angle', 'Ideal bond angle'], ['polar', 'Polar or nonpolar'], ['hyb', 'Hybridization (CHEM 1A)']];
out.push(sec('Skill Check question kinds (10 of one kind each)', KINDS.map(([kd, t]) => item(amp(`course=${kd === 'hyb' ? '1A' : '3A'}&mode=check&kind=${kd}`), t, ''))));

/* every VSEPR shape in 3-D */
const SHAPES = [['co2', '3A', 'Linear, 180°'], ['bf3', '3A', 'Trigonal planar, 120° (octet exception)'], ['so2-3a', '3A', 'Bent from 3 groups, <120° (resonance)'], ['methane', '3A', 'Tetrahedral, 109.5°'], ['ammonia', '3A', 'Trigonal pyramidal, <109.5°'], ['water', '3A', 'Bent from 4 groups, <109.5°'], ['nh4', '3A', 'Ion in brackets: tetrahedral'],
  ['pcl5', '1A', 'Trigonal bipyramidal'], ['sf4', '1A', 'Seesaw (lone pair equatorial)'], ['clf3', '1A', 'T-shaped'], ['xef2', '1A', 'Linear from 5 groups'], ['sf6', '1A', 'Octahedral'], ['brf5', '1A', 'Square pyramidal'], ['xef4', '1A', 'Square planar (lone pairs opposite)']];
out.push(sec('Every shape in 3-D (one molecule each, full build → shape shift → Shape Lock)', SHAPES.filter(([id]) => G.MOL[id]).map(([id, c, t]) => item(amp(`course=${c}&mode=drop&mol=${id}`), `${G.fmtF(G.MOL[id])} · ${t}`, c === '1A' ? 'CHEM 1A (expanded octet).' : ''))));

const page = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Shape Shifter! · vetting checklist</title><style>
body{font:16px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;color:#1f2a33;background:#f6f8fb;margin:0;padding:16px}main{max-width:820px;margin:auto}
h1{font-size:22px;margin:0 0 4px}p.lead{margin:0 0 12px;color:#4c5a65}section{background:#fff;border:1px solid #dde4ec;border-radius:14px;padding:10px 14px;margin:12px 0}h2{font-size:17px;margin:4px 0 8px}
ol{list-style:none;margin:0;padding:0}li{border-top:1px solid #eef2f6}li:first-child{border-top:0}label{display:flex;gap:10px;align-items:flex-start;padding:8px 0;cursor:pointer}
input{width:22px;height:22px;flex:none;margin-top:2px}a{font-weight:700;color:#3b4bc4}small{display:block;color:#5b6873;font-size:13.5px}li.done a{color:#5a8f63}
.bar{position:sticky;top:0;background:#f6f8fb;padding:8px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.bar b{font-size:18px}button{min-height:40px;border-radius:10px;border:2px solid #cfd8e2;background:#fff;font-weight:700;padding:6px 12px;cursor:pointer}
textarea{width:100%;min-height:120px;box-sizing:border-box;border:2px solid #cfd8e2;border-radius:10px;padding:8px;font:inherit}
</style></head><body><main><h1>🎈 Shape Shifter! · vetting checklist</h1>
<p class="lead">Every mode, lesson, level, Skill Check question kind and 3-D shape, with a link straight to it. Tick each one when it looks right. Ticks and notes stay in this browser only. Links open muted in a new tab. Try a few on a phone and a few on a desktop (1100 px+ has its own launch pad and a big-stage play view).</p>
<div class="bar"><b id="cnt"></b><button type="button" id="clr">Clear ticks</button><a href="./">← Back to the game</a></div>
${out.join('\n')}
<section><h2>Notes</h2><textarea id="notes" aria-label="Notes" placeholder="Anything to change: wording, a molecule, a shape, a layout on your phone or desktop…"></textarea></section>
<p class="lead">Built from the game’s lesson and level lists by tools/make-vet.js.</p></main>
<script>const K='itsdrdan-shapeshifter-vet';let s={};try{s=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const bx=[...document.querySelectorAll('input[data-k]')],sv=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}},up=()=>{bx.forEach(b=>b.closest('li').classList.toggle('done',b.checked));document.getElementById('cnt').textContent=bx.filter(b=>b.checked).length+' of '+bx.length+' checked'};
bx.forEach(b=>{b.checked=!!s[b.dataset.k];b.onchange=()=>{s[b.dataset.k]=b.checked;sv();up()}});
const nt=document.getElementById('notes');nt.value=s.notes||'';nt.oninput=()=>{s.notes=nt.value;sv()};
document.getElementById('clr').onclick=()=>{const n=s.notes;s={};if(n)s.notes=n;sv();bx.forEach(b=>b.checked=false);up()};up();</script></body></html>
`;
fs.writeFileSync(path.join(root, 'vet.html'), page);
console.log('vet.html: ' + k + ' links');
