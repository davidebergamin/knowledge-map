// Controlla su Wikipedia e Wikidata ogni nome delle righe «Persone:» e ne salva date e descrizione in dati/persone.json.
// Per gli omonimi si scrive il titolo della voce, «John Kerr (fisico)»: la parentesi non compare sul sito.
// Cerca solo i nomi nuovi e non tocca le correzioni fatte a mano. Uso: node strumenti/persone.mjs (--tutte ricontrolla tutti).
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';

const FILE = 'dati/persone.json';
const note = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
const nomi = new Set(readdirSync('mappa/dettagli').flatMap((f) =>
  readFileSync(`mappa/dettagli/${f}`, 'utf8').split('\n').filter((r) => r.startsWith('Persone:')).flatMap((r) => r.slice(8).split(',').map((n) => n.trim()))));
const nuovi = [...nomi].filter((n) => !note[n] || process.argv.includes('--tutte'));

async function api(sito, parametri) {
  const url = `https://${sito}/w/api.php?${new URLSearchParams({ format: 'json', formatversion: 2, ...parametri })}`;
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url, { headers: { 'User-Agent': 'knowledge-map-check/1.0' } });
    if (r.ok) return r.json();
    if (r.status !== 429 && r.status < 500) throw new Error(`${sito} rifiuta la richiesta: ${r.status}`);
    await new Promise((f) => setTimeout(f, 1000 * Math.min(20, Number(r.headers.get('retry-after')) || 5 * (i + 1))));
  }
  throw new Error(`${sito} non risponde, riprova più tardi`);
}
const anno = (e, p) => {
  const lista = e.claims?.[p] ?? [];
  const v = (lista.find((c) => c.rank === 'preferred') ?? lista[0])?.mainsnak.datavalue?.value;
  return v && v.precision >= 7 ? { anno: parseInt(v.time, 10), circa: v.precision < 9 || undefined } : null;
};

const dubbi = [], avvisi = [];
for (let i = 0; i < nuovi.length; i += 50) {
  const gruppo = nuovi.slice(i, i + 50);
  // Prima il titolo esatto della voce italiana; per chi manca si seguono i rinvii di Wikipedia.
  const chiedi = (cerca) => api('www.wikidata.org', { action: 'wbgetentities', props: 'claims|descriptions|sitelinks', sitefilter: 'itwiki', languages: 'it', ...cerca });
  const trovate = Object.fromEntries(Object.values((await chiedi({ sites: 'itwiki', titles: gruppo.join('|') })).entities).filter((e) => e.sitelinks?.itwiki).map((e) => [e.sitelinks.itwiki.title, e]));
  const persi = gruppo.filter((n) => !trovate[n]);
  if (persi.length) {
    const { redirects = [] } = (await api('it.wikipedia.org', { action: 'query', redirects: 1, titles: persi.join('|') })).query;
    if (redirects.length) {
      const altre = Object.values((await chiedi({ sites: 'itwiki', titles: redirects.map((r) => r.to).join('|') })).entities);
      for (const r of redirects) trovate[r.from] = altre.find((e) => e.sitelinks?.itwiki?.title === r.to);
    }
  }
  for (const n of gruppo) {
    const e = trovate[n];
    const umano = e?.claims?.P31?.some((c) => c.mainsnak.datavalue?.value.id === 'Q5');
    if (!umano) { dubbi.push(n); continue; }
    const frase = e.descriptions?.it?.value ?? '';
    const vita = { nascita: anno(e, 'P569'), morte: anno(e, 'P570') };
    // Se Wikidata si contraddice sulle date, o il mestiere fa pensare a un omonimo, decide una persona.
    const scritti = frase.match(/\((\d{3,4})\s*[–-]\s*(\d{3,4})\)/);
    if (scritti && (+scritti[1] !== vita.nascita?.anno || +scritti[2] !== vita.morte?.anno)) avvisi.push(`${n}: ${scritti[0]} o ${vita.nascita?.anno}–${vita.morte?.anno}?`);
    if (!frase || /calciator|attor|attric|cantant|cestist|ciclist|giocator|professore universitario/.test(frase)) avvisi.push(`${n}: «${frase}» è la persona giusta?`);
    note[n] ??= { ...vita, chi: frase.replace(/\s*\([^)]*\d[^)]*\)/, '') };
  }
}
for (const n of Object.keys(note)) if (!nomi.has(n)) delete note[n];
writeFileSync(FILE, `{\n${Object.keys(note).sort().map((n) => `${JSON.stringify(n)}: ${JSON.stringify(note[n])}`).join(',\n')}\n}\n`);
console.log(`${Object.keys(note).length} persone verificate, ${nuovi.length} cercate ora.`);
if (avvisi.length) console.log(`Da guardare:\n${avvisi.join('\n')}`);
if (dubbi.length) { console.error(`Da correggere, non trovate come persone:\n${dubbi.join('\n')}`); process.exitCode = 1; }
