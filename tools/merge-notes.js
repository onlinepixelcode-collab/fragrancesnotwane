// Adds researched note pyramids to assets/js/catalogue.js.
// Notes live in tools/notes-researched.json, keyed "Brand|Line|Concentration" (as in the catalogue),
// each with the URL of the page they came from. Products that already have notes are left alone.
// Usage: node tools/merge-notes.js
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const catFile = path.join(root, 'assets/js/catalogue.js');
const notes = JSON.parse(fs.readFileSync(path.join(__dirname, 'notes-researched.json'), 'utf8'));
const C = JSON.parse(fs.readFileSync(catFile, 'utf8').replace(/^window\.FN_CATALOGUE=/, '').replace(/;\s*$/, ''));
let n = 0;
C.products.forEach(p => {
  if (p.x || p.nt) return;
  const r = notes[p.b + '|' + p.n + '|' + (p.c || '')];
  if (!r) return;
  p.nt = [r.top, r.heart, r.base];
  p.f = r.family || p.f;
  p.fs = 1;
  n++;
});
fs.writeFileSync(catFile, 'window.FN_CATALOGUE=' + JSON.stringify(C) + ';\n');
console.log(`Notes added to ${n} products; ${C.products.filter(p => p.nt).length} of ${C.products.length} now have notes.`);
