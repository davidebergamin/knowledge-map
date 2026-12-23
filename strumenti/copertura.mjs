// Confronta la mappa con le voci essenziali di Wikipedia (dati/essenziali.json) e dice cosa manca.
// Il confronto è sul nome e sul titolo della voce italiana (dati/voci); la lista va comunque letta.
// Uso: node strumenti/copertura.mjs            percentuali
//      node strumenti/copertura.mjs Physics    voci mancanti nelle sezioni che contengono quella parola
import { readFileSync, readdirSync } from 'node:fs';

const PICCOLE = new Set('di del della dello dei degli delle dell d l la il lo gli le i e ed a in nel da con per un una'.split(' '));
const chiave = (s) => s.replace(/\s*\(.*?\)/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .split(/[^a-z0-9]+/).filter((p) => p && !PICCOLE.has(p)).map((p) => p.replace(/(ch|gh)?[aeiou]+$/, '') || p).join(' ');

const nomi = new Set();
for (const f of readdirSync('mappa', { recursive: true }).filter((n) => n.endsWith('.md')))
  for (const riga of readFileSync(`mappa/${f}`, 'utf8').split('\n')) {
    if (riga.startsWith('#')) nomi.add(chiave(riga));
    else if (riga.includes(':')) for (const n of riga.split(/[:,]/)) nomi.add(chiave(n));
  }
for (const f of readdirSync('dati/voci')) for (const r of readFileSync(`dati/voci/${f}`, 'utf8').split('\n')) if (r.split('\t')[3]) nomi.add(chiave(r.split('\t')[3]));

const filtro = process.argv[2]?.toLowerCase();
for (const [pagina, sezioni] of Object.entries(JSON.parse(readFileSync('dati/essenziali.json', 'utf8')))) {
  let ci = 0, tutte = 0;
  for (const [sezione, voci] of Object.entries(sezioni)) {
    if (filtro && !`${pagina} ${sezione}`.toLowerCase().includes(filtro)) continue;
    const mancano = voci.filter((v) => !nomi.has(chiave(v)));
    ci += voci.length - mancano.length;
    tutte += voci.length;
    if (filtro && mancano.length) console.log(`[${sezione}: ${voci.length - mancano.length} su ${voci.length}] ${mancano.join('; ')}`);
  }
  if (tutte) console.log(`${String(Math.round((100 * ci) / tutte)).padStart(3)}%  ${ci} su ${tutte}  ${pagina}`);
}
