// Controlla su Wikipedia e Wikidata ogni nome delle righe «Persone:» e ne salva date e descrizione in dati/persone.json.
// Per gli omonimi si scrive il titolo della voce, «John Kerr (fisico)»: la parentesi non compare sul sito.
// Cerca solo i nomi nuovi e non tocca le correzioni fatte a mano. Uso: node strumenti/persone.mjs (--tutte ricerca tutti, --date confronta anche gli anni con Wikipedia, più lento).
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';

const FILE = 'dati/persone.json';
const note = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
// Il numero su Wikidata («Q7186») o il titolo su Wikipedia in inglese, per chi si scrive in un altro modo o ha omonimi.
const voci = JSON.parse(readFileSync('dati/voci.json', 'utf8'));
const nomi = new Set(readdirSync('mappa/dettagli').flatMap((f) =>
  readFileSync(`mappa/dettagli/${f}`, 'utf8').split('\n').filter((r) => r.startsWith('Persone:')).flatMap((r) => r.slice(8).split(',').map((n) => n.trim()))));
const nuovi = [...nomi].filter((n) => !note[n] || process.argv.includes('--tutte'));

async function chiedi(url, opzioni = {}) {
  for (let i = 0; i < 4; i++) {
    let attesa = 2;
    try {
      const r = await fetch(url, { ...opzioni, headers: { 'User-Agent': 'knowledge-map-check/1.0', ...opzioni.headers }, signal: AbortSignal.timeout(40000) });
      if (r.ok) return await r.json();
      if (r.status !== 429 && r.status < 500) throw new Error(`${new URL(url).host} rifiuta la richiesta: ${r.status}`);
      attesa = Math.min(60, Number(r.headers.get('retry-after')) || 5 * (i + 1)) + 1;
    } catch (e) {
      if (e.name !== 'TimeoutError' && e.name !== 'TypeError') throw e;
    }
    await new Promise((f) => setTimeout(f, 1000 * attesa));
  }
  throw new Error(`${new URL(url).host} non risponde, riprova più tardi`);
}
const wiki = async (lingua, parametri) => (await chiedi(`https://${lingua}.wikipedia.org/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, redirects: 1, ...parametri })}`)).query;
const pezzi = (lista, n) => Array.from({ length: Math.ceil(lista.length / n) }, (_, i) => lista.slice(i * n, i * n + n));

/** Le persone (solo esseri umani) che su Wikipedia hanno questi titoli, con date e descrizioni di Wikidata. */
async function wikidata(lingua, titoli) {
  const chi = lingua === 'id' ? `VALUES ?e { ${titoli.map((t) => `wd:${t}`).join(' ')} } BIND(STRAFTER(STR(?e), 'entity/') AS ?t)` : `VALUES ?t { ${titoli.map((t) => `${JSON.stringify(t)}@${lingua}`).join(' ')} }
    ?a schema:name ?t; schema:isPartOf <https://${lingua}.wikipedia.org/>; schema:about ?e. ?e wdt:P31 wd:Q5.`;
  const query = `SELECT ?t ?en ?di ?de ?n ?np ?m ?mp WHERE {
    ${chi}
    OPTIONAL { ?b schema:about ?e; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?en }
    OPTIONAL { ?e schema:description ?di FILTER(LANG(?di) = "it") } OPTIONAL { ?e schema:description ?de FILTER(LANG(?de) = "en") }
    OPTIONAL { ?e p:P569 ?x. ?x a wikibase:BestRank; psv:P569 [wikibase:timeValue ?n; wikibase:timePrecision ?np] }
    OPTIONAL { ?e p:P570 ?y. ?y a wikibase:BestRank; psv:P570 [wikibase:timeValue ?m; wikibase:timePrecision ?mp] } }`;
  const { results } = await chiedi('https://query.wikidata.org/sparql', { method: 'POST', body: new URLSearchParams({ query, format: 'json' }) });
  const trovati = new Map();
  for (const r of results.bindings) if (!trovati.has(r.t.value)) trovati.set(r.t.value, {
    en: r.en?.value, frase: r.di?.value ?? '', inglese: r.de?.value ?? '', nascita: anno(r.n, r.np), morte: anno(r.m, r.mp),
  });
  return trovati;
}
const anno = (v, precisione) => {
  const n = v && parseInt(v.value, 10), p = Number(precisione?.value);
  if (!v || Number.isNaN(n) || p < 7 || (p === 7 && n > 1800)) return null;
  // In questo formato l'anno 0 esiste: il 384 a.C. è -383.
  const vero = n <= 0 ? n - 1 : n;
  return p === 7 ? { anno: n, secolo: true } : { anno: vero, circa: p < 9 || undefined };
};

const salva = () => writeFileSync(FILE, `{\n${Object.keys(note).sort().map((n) => `${JSON.stringify(n)}: ${JSON.stringify(note[n])}`).join(',\n')}\n}\n`);

const dubbi = [], avvisi = [], daRivedere = [];
async function verifica(gruppo, rinvii) {
  // Prima la voce italiana, seguendo i rinvii; chi non c'è in italiano si cerca in inglese.
  const trovate = {};
  const titolo = Object.fromEntries(gruppo.map((n) => [n, voci[n] ?? n]));
  const conId = (n) => /^Q\d+$/.test(voci[n] ?? '');
  async function cerca(lingua, nomi) {
    if (!nomi.length) return;
    const persone = await wikidata(lingua, [...new Set(nomi.map((n) => titolo[n]))]);
    for (const n of nomi) if (persone.has(titolo[n])) trovate[n] = persone.get(titolo[n]);
  }
  const mancano = () => gruppo.filter((n) => !trovate[n] && !conId(n));
  await cerca('id', gruppo.filter(conId));
  await cerca('it', mancano().filter((n) => !voci[n]));
  await cerca('en', mancano());
  // Chi non si trova può essere scritto come un rinvio: si segue e si riprova. Wikipedia limita le richieste, quindi solo alla fine e solo per loro.
  if (rinvii) for (const lingua of ['it', 'en']) {
    const resto = mancano().filter((n) => lingua === 'en' || !voci[n]);
    if (!resto.length) continue;
    for (const p of pezzi(resto, 50)) {
      const { normalized = [], redirects = [] } = await wiki(lingua, { titles: p.map((n) => titolo[n]).join('|') });
      for (const n of p) for (const cambi of [normalized, redirects]) titolo[n] = cambi.find((c) => c.from === titolo[n])?.to ?? titolo[n];
    }
    await cerca(lingua, resto);
  }
  for (const n of gruppo) {
    const e = trovate[n];
    if (!e) { (rinvii ? dubbi : daRivedere).push(n); continue; }
    const { frase, nascita, morte } = e, vita = { nascita, morte };
    // Se Wikidata si contraddice sulle date, o il mestiere fa pensare a un omonimo, decide una persona.
    const scritti = frase.match(/\((\d{3,4})\s*[–-]\s*(\d{3,4})\)/);
    if (scritti && (+scritti[1] !== vita.nascita?.anno || +scritti[2] !== vita.morte?.anno)) avvisi.push(`${n}: ${scritti[0]} o ${vita.nascita?.anno}–${vita.morte?.anno}?`);
    if (!frase) avvisi.push(`${n}: manca la descrizione in italiano, in inglese è «${e.inglese}»`);
    else if (/calciator|hockey|football|sacerdote|politico statunitense|attor|attric|cantant|cestist|ciclist|giocator|professore universitario/.test(frase)) avvisi.push(`${n}: «${frase}» è la persona giusta?`);
    note[n] ??= { ...vita, chi: frase.replace(/\s*\([^)]*\d[^)]*\)/, '') };
  }
  salva();
}
// Wikidata a volte sbaglia: gli anni di nascita e morte devono comparire anche nell'inizio della voce inglese o italiana.
async function confronta(nomi) {
  const manca = (testo, d) => d && !d.secolo && !d.circa && !testo.includes(Math.abs(d.anno));
  let resta = nomi;
  for (const lingua of ['en', 'it']) {
    const ancora = [];
    for (const p of pezzi(resta, 20)) {
      const { normalized = [], redirects = [], pages = [] } = await wiki(lingua, { prop: 'extracts', exintro: 1, explaintext: 1, exlimit: 20, titles: p.map((n) => (lingua === 'en' && voci[n]) || n).join('|') });
      for (const n of p) {
        let t = (lingua === 'en' && voci[n]) || n;
        for (const cambi of [normalized, redirects]) t = cambi.find((c) => c.from === t)?.to ?? t;
        const testo = (pages.find((v) => v.title === t)?.extract ?? '').slice(0, 700);
        if (manca(testo, note[n].nascita) || manca(testo, note[n].morte)) ancora.push([n, testo]);
      }
    }
    if (lingua === 'it') for (const [n, testo] of ancora) avvisi.push(`${n}: ${note[n].nascita?.anno ?? '?'}–${note[n].morte?.anno ?? ''}? Wikipedia dice «${testo.slice(0, 130).replace(/\s+/g, ' ')}»`);
    resta = ancora.map(([n]) => n);
  }
}
for (const gruppo of pezzi(nuovi, 100)) await verifica(gruppo, false);
for (const gruppo of pezzi([...daRivedere], 100)) await verifica(gruppo, true);
for (const n of Object.keys(note)) if (!nomi.has(n)) delete note[n];
salva();
// La stessa persona scritta in due modi: stesse date e una parola del nome in comune.
const perDate = Map.groupBy(Object.keys(note).filter((n) => note[n].nascita && note[n].morte), (n) => `${note[n].nascita.anno} ${note[n].morte.anno}`);
for (const uguali of perDate.values()) for (const [i, a] of uguali.entries()) for (const b of uguali.slice(i + 1))
  if (a.split(' ').some((p) => p.length > 3 && b.split(' ').includes(p))) avvisi.push(`${a} e ${b}: è la stessa persona?`);
if (process.argv.includes('--date')) await confronta([...nomi].filter((n) => note[n]));
console.log(`${Object.keys(note).length} persone verificate, ${nuovi.length} cercate ora.`);
if (avvisi.length) console.log(`Da guardare:\n${avvisi.join('\n')}`);
if (dubbi.length) { console.error(`Da correggere, non trovate come persone:\n${dubbi.join('\n')}`); process.exitCode = 1; }
