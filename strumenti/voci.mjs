// Per ogni nome della mappa trova la voce di Wikipedia in italiano e in inglese e il nome inglese.
// Scrive dati/voci/<disciplina>.tsv: sezione, nome, nome inglese, voce italiana, voce inglese, note.
// Note: «?» da rivedere (manca, ambigua o rinvio), «ok» rivista: non si tocca più.
// Uso: node strumenti/voci.mjs            cerca i nomi nuovi
//      node strumenti/voci.mjs correzioni.tsv...  applica le correzioni e controlla che le voci esistano
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const DIR = 'dati/voci';
mkdirSync(DIR, { recursive: true });
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\+/g, 'p').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// I nomi, nell'ordine dei file: [sezione, nome, è un ramo].
const mappa = new Map();
for (const f of readdirSync('mappa').filter((f) => f.endsWith('.md'))) {
  let d;
  for (const r of readFileSync(`mappa/${f}`, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)) {
    if (r.startsWith('## ')) { d = r.slice(3); mappa.set(d, [['', d, false]]); }
    else if (!r.startsWith('# ')) {
      const i = r.indexOf(':');
      mappa.get(d).push(['', `${r.slice(0, i)}:`, true], ...r.slice(i + 1).split(',').map((v) => ['', v.trim(), false]));
    }
  }
}
for (const f of readdirSync('mappa/dettagli')) {
  let d, a;
  for (const r of readFileSync(`mappa/dettagli/${f}`, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean)) {
    if (r.startsWith('## ')) a = r.slice(3);
    else if (r.startsWith('# ')) d = r.slice(2);
    else if (!r.startsWith('Persone:')) {
      const i = r.indexOf(':');
      mappa.get(d).push([a, `${r.slice(0, i)}:`, true], ...r.slice(i + 1).split(',').map((v) => [a, v.trim(), false]));
    }
  }
}

const file = (d) => `${DIR}/${slug(d)}.tsv`;
const chiave = (sezione, nome) => `${sezione}\t${nome}`;
const note = new Map();
for (const d of mappa.keys()) {
  const m = new Map();
  if (existsSync(file(d))) for (const r of readFileSync(file(d), 'utf8').split('\n').filter(Boolean)) {
    const [s, n, en, it, wen, nota = ''] = r.split('\t');
    m.set(chiave(s, n), { en, it, wen, nota });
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
  throw new Error(`${lingua}.wikipedia.org non risponde, riprova più tardi`);
}
/** titolo → { titolo vero, altra lingua, rinvio, ambigua } */
async function cerca(lingua, titoli) {
  const altra = lingua === 'it' ? 'en' : 'it', trovate = new Map();
  const lista = [...new Set(titoli)];
  for (let i = 0; i < lista.length; i += 50) {
    const g = lista.slice(i, i + 50);
    const { normalized = [], redirects = [], pages = [] } = await chiedi(lingua, { prop: 'langlinks|pageprops', lllang: altra, lllimit: 500, ppprop: 'disambiguation', titles: g.join('|') });
    const pagine = new Map(pages.map((p) => [p.title, p]));
    for (const t of g) {
      const n = normalized.find((c) => c.from === t)?.to ?? t, r = redirects.find((c) => c.from === n), p = pagine.get(r?.to ?? n);
      if (!p || p.missing || p.invalid) continue;
      trovate.set(t, { titolo: p.title, altra: p.langlinks?.[0]?.title ?? '', rinvio: !!r, ambigua: !!p.pageprops && 'disambiguation' in p.pageprops });
    }
    if (i % 500 === 0) console.log(`${lingua}: ${i + g.length} di ${lista.length}`);
    await new Promise((f) => setTimeout(f, 350));
  }
  return trovate;
}
const salva = () => { for (const [d, voci] of mappa) writeFileSync(file(d), voci.map(([s, n]) => { const v = note.get(d).get(chiave(s, n)) ?? { en: '', it: '', wen: '', nota: '?' }; return [s, n, v.en, v.it, v.wen, v.nota].join('\t'); }).join('\n') + '\n'); };
const nudo = (t) => t.replace(/\s*\(.*\)$/, '');

const correzioni = process.argv.slice(2);
if (!correzioni.length) {
  const nuovi = [...mappa].flatMap(([d, voci]) => voci.filter(([s, n, ramo]) => !ramo && !note.get(d).has(chiave(s, n))).map(([s, n]) => [d, s, n]));
  const trovate = await cerca('it', nuovi.map(([, , n]) => n));
  for (const [d, s, n] of nuovi) {
    const v = trovate.get(n);
    const buona = v && !v.ambigua;
    note.get(d).set(chiave(s, n), { en: buona && !v.rinvio ? nudo(v.altra) : '', it: buona ? v.titolo : '', wen: buona ? v.altra : '', nota: buona && !v.rinvio && v.altra ? '' : '?' });
  }
  salva();
} else {
  // Correzioni: disciplina, sezione, nome, nome inglese, voce inglese, voce italiana («-» se non c'è, vuoto per lasciare quella trovata).
  const righe = [], problemi = [];
  for (const f of correzioni) for (const r of readFileSync(f, 'utf8').split('\n').filter((x) => x.trim())) {
    const [d, s, n, en, wen = '', it = ''] = r.split('\t').map((x) => x.trim());
    const v = note.get(d)?.get(chiave(s, n)) ?? (mappa.get(d)?.some(([a, b]) => a === s && b === n) ? {} : undefined);
    if (!v) { problemi.push(`${f}: «${d} / ${s} / ${n}» non è sulla mappa`); continue; }
    if (!en) { problemi.push(`${f}: manca il nome inglese di «${n}»`); continue; }
    righe.push({ d, s, n, en, wen, it });
  }
  const inglesi = await cerca('en', righe.map((r) => r.wen).filter((t) => t && t !== '-'));
  const italiane = await cerca('it', righe.map((r) => r.it).filter((t) => t && t !== '-'));
  for (const r of righe) {
    const prima = note.get(r.d).get(chiave(r.s, r.n)) ?? { it: '', wen: '' };
    const e = inglesi.get(r.wen), i = italiane.get(r.it);
    for (const [lingua, t, v] of [['en', r.wen, e], ['it', r.it, i]]) if (t && t !== '-' && (!v || v.ambigua)) problemi.push(`${r.d} / ${r.s} / ${r.n}: la voce ${lingua} «${t}» ${v ? 'è una pagina di omonimi' : 'non esiste'}`);
    const wen = r.wen === '-' ? '' : r.wen ? (e && !e.ambigua ? e.titolo : '') : prima.wen;
    const it = r.it === '-' ? '' : r.it ? (i && !i.ambigua ? i.titolo : '') : r.wen && r.wen !== '-' && e && !e.ambigua ? e.altra : prima.it;
    note.get(r.d).set(chiave(r.s, r.n), { en: r.en, it, wen, nota: 'ok' });
  }
  salva();
  if (problemi.length) console.log(`\n${problemi.length} problemi:\n${problemi.join('\n')}`);
}
let tot = 0, coi = 0, dub = 0;
for (const [d, voci] of mappa) for (const [s, n, ramo] of voci) { if (ramo) continue; const v = note.get(d).get(chiave(s, n)); tot++; if (v?.it || v?.wen) coi++; if (v?.nota === '?') dub++; }
console.log(`${tot} voci, ${coi} con la pagina, ${dub} da rivedere`);
