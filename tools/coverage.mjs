// Compares the map with Wikipedia's vital articles (data/vital-articles.json) and says what is missing.
// An article is on the map if a name on the map links to that very page (data/names) or is called the same.
// The others have a reason in data/excluded.tsv: title, reason, note. The reasons:
//   other-name    it is there, written in another way: the note says where (“Subject / Topic / Name”) and this script checks it
//   group         a single case (a species, a model, a brand) of a group that is there: the note says which one, and it is checked
//   work          a single work or object, too small for the map
//   instance      not knowledge but a particular case: a company, a team, a flag, a place
//   out-of-scope  a service page, a list or a theme too generic to have one place
// Usage: node tools/coverage.mjs            percentages; exits with 1 if an article has no reason or an exclusion is wrong
//        node tools/coverage.mjs Physics    articles without a reason in the sections containing that word
import { existsSync, readFileSync, readdirSync } from 'node:fs';

import { split } from '../src/lib/names.mjs';

const REASONS = ['other-name', 'group', 'work', 'instance', 'out-of-scope'];
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();

/** The names and the Wikipedia titles on the map, and all the places “Subject / Topic / Name”. */
export function readMap(base = '.') {
  const names = new Set(), titles = new Set(), places = new Set();
  const lines = (f) => readFileSync(`${base}/${f}`, 'utf8').split('\n').map((r) => r.trim()).filter(Boolean);
  const add = (n, ...place) => places.add(plain([...place, n].join(' / ')));
  for (const f of readdirSync(`${base}/map`).filter((n) => n.endsWith('.md'))) {
    let d;
    for (const r of lines(`map/${f}`)) {
      if (r.startsWith('## ')) add(d = r.slice(3));
      else if (r.startsWith('# ')) add(r.slice(2));
      else { add(r.slice(0, r.indexOf(':')), d); for (const n of split(r.slice(r.indexOf(':') + 1))) add(n, d); }
    }
  }
  for (const f of readdirSync(`${base}/map/topics`)) {
    let d, a;
    for (const r of lines(`map/topics/${f}`)) {
      if (r.startsWith('## ')) a = r.slice(3);
      else if (r.startsWith('# ')) d = r.slice(2);
      else { add(r.slice(0, r.indexOf(':')), d, a); for (const n of split(r.slice(r.indexOf(':') + 1))) add(n, d, a); }
    }
  }
  for (const f of readdirSync(`${base}/data/names`)) for (const r of rows(`${base}/data/names/${f}`)) {
    const [, en, it, wen, wit] = f === 'areas.tsv' ? ['', ...r.split('\t')] : r.split('\t');
    for (const n of [en, it]) if (n) names.add(plain(n.replace(/:$/, '')));
    for (const t of [wen, wit]) if (t) titles.add(plain(t));
  }
  return { places, has: (t) => titles.has(plain(t)) || names.has(plain(t)) };
}
const rows = (f) => readFileSync(f, 'utf8').split('\n').filter(Boolean);

if (import.meta.main) {
  const { places, has } = readMap();
  const scarti = new Map(), problemi = [];
  if (existsSync('data/excluded.tsv')) readFileSync('data/excluded.tsv', 'utf8').split('\n').forEach((r, i) => {
    if (!r) return;
    const [t, motivo, nota = ''] = r.split('\t');
    if (!REASONS.includes(motivo)) problemi.push(`data/excluded.tsv:${i + 1}: unknown reason “${motivo}”`);
    else if (['other-name', 'group'].includes(motivo) && !places.has(plain(nota))) problemi.push(`data/excluded.tsv:${i + 1}: “${t}”: “${nota}” is not on the map`);
    if (scarti.has(t)) problemi.push(`data/excluded.tsv:${i + 1}: “${t}” appears twice`);
    scarti.set(t, motivo);
  });

  const filtro = process.argv[2]?.toLowerCase();
  const usati = new Set(), somma = { tutte: 0, mappa: 0, senza: 0 }, motivi = Object.fromEntries(REASONS.map((m) => [m, 0]));
  const perc = (a, b) => `${((100 * a) / b).toFixed(1).padStart(5)}%`;
  for (const [pagina, sezioni] of Object.entries(JSON.parse(readFileSync('data/vital-articles.json', 'utf8')))) {
    const n = { tutte: 0, mappa: 0, altro: 0, scartate: 0, senza: 0 };
    for (const [sezione, voci] of Object.entries(sezioni)) {
      if (filtro && !`${pagina} ${sezione}`.toLowerCase().includes(filtro)) continue;
      const mancano = [];
      for (const v of voci) {
        n.tutte++;
        const m = scarti.get(v);
        usati.add(v);
        if (has(v)) n.mappa++;
        else if (m) { motivi[m]++; if (m === 'other-name') n.altro++; else n.scartate++; }
        else { n.senza++; mancano.push(v); }
      }
      if (filtro && mancano.length) console.log(`[${sezione}: ${mancano.length} without a reason out of ${voci.length}] ${mancano.join('; ')}`);
    }
    if (!n.tutte) continue;
    somma.tutte += n.tutte; somma.mappa += n.mappa + n.altro; somma.senza += n.senza;
    console.log(`${perc(n.mappa + n.altro, n.tutte)} on the map, ${perc(n.tutte - n.senza, n.tutte)} accounted for  ${pagina}: ${n.tutte} articles, ${n.mappa} found, ${n.altro} under another name, ${n.scartate} left out, ${n.senza} without a reason`);
  }
  for (const t of scarti.keys()) if (!filtro && !usati.has(t)) problemi.push(`data/excluded.tsv: “${t}” is not a vital article`);
  console.log(`\n${somma.tutte} articles in all: ${perc(somma.mappa, somma.tutte)} on the map, ${perc(somma.tutte - somma.senza, somma.tutte)} accounted for. Reasons: ${REASONS.map((m) => `${m} ${motivi[m]}`).join(', ')}`);
  if (problemi.length) console.log(`${problemi.length} problems:\n${problemi.join('\n')}`);
  if (problemi.length || somma.senza) process.exit(1);
}
