// Per ogni persona di dati/persone.json trova nome e descrizione in inglese e le voci di Wikipedia nelle due lingue.
// Scrive dati/persone-inglese.json; cerca solo chi manca. Uso: node strumenti/persone-inglese.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const FILE = 'dati/persone-inglese.json';
const leggi = (f) => JSON.parse(readFileSync(f, 'utf8'));
const persone = leggi('dati/persone.json'), alias = leggi('dati/voci.json');
const note = existsSync(FILE) ? leggi(FILE) : {};
const attendi = (s) => new Promise((f) => setTimeout(f, 1000 * s));
async function chiedi(url, body, tipo) {
  for (let i = 0; i < 6; i++) {
    let s = 5 * (i + 1);
    try {
      const r = await fetch(url, { method: 'POST', body: new URLSearchParams(body), headers: { 'User-Agent': 'knowledge-map-check/1.0', Accept: tipo }, signal: AbortSignal.timeout(60000) });
      if (r.ok) return await r.json();
      s = Math.min(60, Number(r.headers.get('retry-after')) || s);
    } catch (e) { if (!['TimeoutError', 'TypeError', 'SyntaxError'].includes(e.name)) throw e; }
    await attendi(s);
  }
  throw new Error(`${new URL(url).host} non risponde, riprova più tardi`);
}
async function trova(lingua, coppie) { // [nome, titolo]
  const altra = lingua === 'it' ? 'en' : 'it';
  for (let i = 0; i < coppie.length; i += 150) {
    const g = coppie.slice(i, i + 150);
    const query = lingua === 'id' ? `SELECT ?t ?it ?wen ?d WHERE { VALUES ?e { ${g.map(([, t]) => `wd:${t}`).join(' ')} } BIND(STRAFTER(STR(?e), 'entity/') AS ?t)
      OPTIONAL { ?a schema:about ?e; schema:isPartOf <https://it.wikipedia.org/>; schema:name ?it } OPTIONAL { ?b schema:about ?e; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?wen }
      OPTIONAL { ?e schema:description ?d FILTER(LANG(?d) = "en") } }` : `SELECT ?t ?u ?d WHERE { VALUES ?t { ${g.map(([, t]) => `${JSON.stringify(t)}@${lingua}`).join(' ')} }
      ?a schema:name ?t; schema:isPartOf <https://${lingua}.wikipedia.org/>; schema:about ?e. ?e wdt:P31 wd:Q5.
      OPTIONAL { ?b schema:about ?e; schema:isPartOf <https://${altra}.wikipedia.org/>; schema:name ?u } OPTIONAL { ?e schema:description ?d FILTER(LANG(?d) = "en") } }`;
    const { results } = await chiedi('https://query.wikidata.org/sparql', { query }, 'application/sparql-results+json');
    for (const r of results.bindings) for (const [n, t] of g) if (t === r.t.value) {
      const it = r.it?.value ?? (lingua === 'it' ? t : r.u?.value ?? ''), wen = r.wen?.value ?? (lingua === 'en' ? t : lingua === 'it' ? r.u?.value ?? '' : '');
      note[n] = { en: pulito(n, wen || n), chi: (r.d?.value ?? '').replace(/\s*\([^)]*\d[^)]*\)/, ''), it, wen };
    }
  }
}
// I titoli nobiliari non fanno parte del nome; dove il nome vero è il titolo, si usa quello.
const NOMI = { 'Lord Rayleigh': 'Lord Rayleigh', 'Georges-Louis Leclerc de Buffon': 'Comte de Buffon' };
const pulito = (n, en) => NOMI[n] ?? en.replace(/\s*\(.*\)$/, '').replace(/^Sir /, '').replace(/, (\d+\w+ )?(Baronet|Baron|Earl|Viscount|Duke|Marquess|Count|Comte)\b.*$/, '');
const mancano = () => Object.keys(persone).filter((n) => !note[n]);
const conId = (n) => /^Q\d+$/.test(alias[n] ?? '');
await trova('id', mancano().filter(conId).map((n) => [n, alias[n]]));
await trova('it', mancano().filter((n) => !alias[n]).map((n) => [n, n]));
await trova('en', mancano().filter((n) => !conId(n)).map((n) => [n, alias[n] ?? n]));
// Chi resta è scritto come un rinvio: si segue e si riprova.
for (const lingua of ['it', 'en']) {
  const resto = mancano().filter((n) => !conId(n)), coppie = [];
  for (let i = 0; i < resto.length; i += 50) {
    const g = resto.slice(i, i + 50), titolo = (n) => (lingua === 'en' && alias[n]) || n;
    const { query: q } = await chiedi(`https://${lingua}.wikipedia.org/w/api.php`, { action: 'query', format: 'json', formatversion: 2, redirects: 1, titles: g.map(titolo).join('|') }, 'application/json');
    for (const n of g) { let t = titolo(n); for (const c of [q.normalized ?? [], q.redirects ?? []]) t = c.find((x) => x.from === t)?.to ?? t; if (t !== titolo(n)) coppie.push([n, t]); }
  }
  await trova(lingua, coppie);
}
for (const n of Object.keys(note)) if (!persone[n]) delete note[n];
writeFileSync(FILE, `{\n${Object.keys(note).sort().map((n) => `${JSON.stringify(n)}: ${JSON.stringify(note[n])}`).join(',\n')}\n}\n`);
console.log(`${Object.keys(note).length} persone, ${Object.values(note).filter((p) => !p.chi).length} senza descrizione inglese`);
if (mancano().length) { console.log(`Non trovate:\n${mancano().join('\n')}`); process.exitCode = 1; }
