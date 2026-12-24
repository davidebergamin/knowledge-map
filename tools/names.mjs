// Finds the Italian name and the Wikipedia articles, in English and in Italian, of every name on the map.
// Writes data/names/<subject>.tsv: topic, name, Italian name, English article, Italian article, note.
// Notes: “?” to be checked (missing or ambiguous), “ok” checked: never touched again, “new” still to be searched.
// Usage: node tools/names.mjs                       searches the new names
//        node tools/names.mjs corrections.tsv...    applies the corrections and checks that the articles exist
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { slug, split } from '../src/lib/names.mjs';

const DIR = 'data/names';
mkdirSync(DIR, { recursive: true });

// The names, in the order of the files: [topic, name, is a branch].
const mappa = new Map();
for (const f of readdirSync('map').filter((f) => f.endsWith('.md'))) {
  let d;
  for (const r of readFileSync(`map/${f}`, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)) {
    if (r.startsWith('## ')) { d = r.slice(3); mappa.set(d, [['', d, false]]); }
    else if (!r.startsWith('# ')) {
      const i = r.indexOf(':');
      mappa.get(d).push(['', `${r.slice(0, i)}:`, true], ...split(r.slice(i + 1)).map((v) => ['', v, false]));
    }
  }
}
for (const f of readdirSync('map/topics')) {
  let d, a;
  for (const r of readFileSync(`map/topics/${f}`, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)) {
    if (r.startsWith('## ')) a = r.slice(3);
    else if (r.startsWith('# ')) d = r.slice(2);
    else {
      const i = r.indexOf(':');
      mappa.get(d).push([a, `${r.slice(0, i)}:`, true], ...split(r.slice(i + 1)).map((v) => [a, v, false]));
    }
  }
}

const file = (d) => `${DIR}/${slug(d)}.tsv`;
const chiave = (sezione, nome) => `${sezione}\t${nome}`;
const note = new Map();
for (const d of mappa.keys()) {
  const m = new Map();
  if (existsSync(file(d))) for (const r of readFileSync(file(d), 'utf8').split('\n').filter(Boolean)) {
    const [s, n, nome, wen, it, nota = ''] = r.split('\t');
    if (nota !== 'new') m.set(chiave(s, n), { nome, wen, it, nota });
  }
  note.set(d, m);
}

async function chiedi(lingua, parametri) {
  for (let i = 0; i < 8; i++) {
    let attesa = 5 * (i + 1);
    try {
      const r = await fetch(`https://${lingua}.wikipedia.org/w/api.php`, { method: 'POST', headers: { 'User-Agent': 'knowledge-map-check/1.0' }, signal: AbortSignal.timeout(40000),
        body: new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, redirects: 1, maxlag: 5, ...parametri }) });
      if (r.ok) { const j = await r.json(); if (!j.error) return j.query; } else attesa = Math.min(60, Number(r.headers.get('retry-after')) || attesa) + 1;
    } catch (e) { if (e.name !== 'TimeoutError' && e.name !== 'TypeError') throw e; }
    await new Promise((f) => setTimeout(f, 1000 * attesa));
  }
  throw new Error(`${lingua}.wikipedia.org is not answering, try again later`);
}
/** The articles with exactly these titles, from Wikidata: many at a time, without following redirects. */
async function esatte(lingua, titoli) {
  const altra = lingua === 'it' ? 'en' : 'it', trovate = new Map(), lista = [...new Set(titoli)];
  const grande = (t) => t[0].toUpperCase() + t.slice(1);
  for (let i = 0; i < lista.length; i += 250) {
    const g = lista.slice(i, i + 250), scritti = new Map(g.map((t) => [grande(t), t]));
    const query = `SELECT ?t ?u ?x WHERE { VALUES ?t { ${[...scritti.keys()].map((t) => `${JSON.stringify(t)}@${lingua}`).join(' ')} }
      ?a schema:name ?t; schema:isPartOf <https://${lingua}.wikipedia.org/>; schema:about ?e.
      OPTIONAL { ?b schema:about ?e; schema:isPartOf <https://${altra}.wikipedia.org/>; schema:name ?u }
      OPTIONAL { ?e wdt:P31 ?x. VALUES ?x { wd:Q4167410 wd:Q22808320 } } }`;
    let j;
    for (let k = 0; k < 6 && !j; k++) {
      try {
        const r = await fetch('https://query.wikidata.org/sparql', { method: 'POST', headers: { 'User-Agent': 'knowledge-map-check/1.0', Accept: 'application/sparql-results+json' }, body: new URLSearchParams({ query }), signal: AbortSignal.timeout(60000) });
        if (r.ok) { j = await r.json(); break; }
        await new Promise((f) => setTimeout(f, 1000 * Math.min(60, Number(r.headers.get('retry-after')) || 5 * (k + 1))));
      } catch (e) { if (e.name !== 'TimeoutError' && e.name !== 'TypeError' && e.name !== 'SyntaxError') throw e; await new Promise((f) => setTimeout(f, 5000)); }
    }
    if (!j) throw new Error('Wikidata is not answering, try again later');
    for (const r of j.results.bindings) trovate.set(scritti.get(r.t.value), { titolo: r.t.value, altra: r.u?.value ?? '', rinvio: false, ambigua: !!r.x });
    console.log(`${lingua}: ${i + g.length} of ${lista.length}`);
  }
  return trovate;
}
/** The articles with these titles, following redirects: { real title, other language, redirect, ambiguous } */
async function cerca(lingua, titoli) {
  const trovate = new Map();
  const lista = [...new Set(titoli)];
  for (let i = 0; i < lista.length; i += 50) {
    const g = lista.slice(i, i + 50);
    const { normalized = [], redirects = [], pages = [] } = await chiedi(lingua, { prop: 'pageprops', ppprop: 'disambiguation', titles: g.join('|') });
    const pagine = new Map(pages.map((p) => [p.title, p]));
    for (const t of g) {
      const n = normalized.find((c) => c.from === t)?.to ?? t, r = redirects.find((c) => c.from === n), p = pagine.get(r?.to ?? n);
      if (!p || p.missing || p.invalid) continue;
      trovate.set(t, { titolo: p.title, altra: '', rinvio: !!r, ambigua: !!p.pageprops && 'disambiguation' in p.pageprops });
    }
    if (i % 500 === 0) console.log(`${lingua}: ${i + g.length} of ${lista.length}`);
    await new Promise((f) => setTimeout(f, 350));
  }
  const vere = await esatte(lingua, [...trovate.values()].map((v) => v.titolo));
  for (const v of trovate.values()) v.altra = vere.get(v.titolo)?.altra ?? '';
  return trovate;
}
const salva = () => { for (const [d, voci] of mappa) writeFileSync(file(d), voci.map(([s, n]) => { const v = note.get(d).get(chiave(s, n)) ?? { nome: '', wen: '', it: '', nota: 'new' }; return [s, n, v.nome, v.wen, v.it, v.nota].join('\t'); }).join('\n') + '\n'); };
const nudo = (t) => t.replace(/\s*\(.*\)$/, '');

const correzioni = process.argv.slice(2);
if (!correzioni.length) {
  const nuovi = [...mappa].flatMap(([d, voci]) => voci.filter(([s, n, ramo]) => !ramo && !note.get(d).has(chiave(s, n))).map(([s, n]) => [d, s, n]));
  const trovate = await esatte('en', nuovi.map(([, , n]) => n));
  for (const [d, s, n] of nuovi) {
    const v = trovate.get(n);
    const buona = v && !v.ambigua;
    note.get(d).set(chiave(s, n), { nome: buona ? nudo(v.altra) : '', wen: buona ? v.titolo : '', it: buona ? v.altra : '', nota: buona && !v.rinvio && v.altra ? '' : '?' });
  }
  salva();
} else {
  // Corrections: subject, topic, name, Italian name, English article, Italian article (“-” if there is none, empty to keep the one found).
  const righe = [], problemi = [];
  for (const f of correzioni) for (const r of readFileSync(f, 'utf8').split('\n').filter((x) => x.trim())) {
    const [d, s, n, nome, wen = '', it = ''] = r.split('\t').map((x) => x.trim());
    const v = note.get(d)?.get(chiave(s, n)) ?? (mappa.get(d)?.some(([a, b]) => a === s && b === n) ? {} : undefined);
    if (!v) { problemi.push(`${f}: “${d} / ${s} / ${n}” is not on the map`); continue; }
    if (!nome) { problemi.push(`${f}: the Italian name of “${n}” is missing`); continue; }
    righe.push({ d, s, n, nome, wen, it });
  }
  const tutte = async (lingua, titoli) => {
    const v = await esatte(lingua, titoli);
    const resto = titoli.filter((t) => !v.has(t));
    return resto.length ? new Map([...v, ...await cerca(lingua, resto)]) : v;
  };
  const inglesi = await tutte('en', righe.map((r) => r.wen).filter((t) => t && t !== '-'));
  const italiane = await tutte('it', righe.map((r) => r.it).filter((t) => t && t !== '-'));
  for (const r of righe) {
    const prima = note.get(r.d).get(chiave(r.s, r.n)) ?? { it: '', wen: '' };
    const e = inglesi.get(r.wen), i = italiane.get(r.it);
    for (const [lingua, t, v] of [['en', r.wen, e], ['it', r.it, i]]) if (t && t !== '-' && (!v || v.ambigua)) problemi.push(`${r.d} / ${r.s} / ${r.n}: the ${lingua} article “${t}” ${v ? 'is a disambiguation page' : 'does not exist'}`);
    const wen = r.wen === '-' ? '' : r.wen ? (e && !e.ambigua ? e.titolo : '') : prima.wen;
    const it = r.it === '-' ? '' : r.it ? (i && !i.ambigua ? i.titolo : '') : r.wen && r.wen !== '-' && e && !e.ambigua ? e.altra || (prima.wen ? '' : prima.it) : prima.it;
    note.get(r.d).set(chiave(r.s, r.n), { nome: r.nome, wen, it, nota: 'ok' });
  }
  salva();
  if (problemi.length) console.log(`\n${problemi.length} problems:\n${problemi.join('\n')}`);
}
let tot = 0, coi = 0, dub = 0;
for (const [d, voci] of mappa) for (const [s, n, ramo] of voci) { if (ramo) continue; const v = note.get(d).get(chiave(s, n)); tot++; if (v?.it || v?.wen) coi++; if (v?.nota === '?') dub++; }
console.log(`${tot} names, ${coi} with an article, ${dub} to be checked`);
