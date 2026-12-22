// Controlla su Wikipedia e Wikidata ogni nome delle righe «Persone:» e ne salva date e descrizione in dati/persone.json.
// Per gli omonimi si scrive il titolo della voce, «John Kerr (fisico)»: la parentesi non compare sul sito.
// Cerca solo i nomi nuovi e non tocca le correzioni fatte a mano. Uso: node strumenti/persone.mjs (--tutte ricontrolla tutti).
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';

const FILE = 'dati/persone.json';
const note = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {};
// Titoli su Wikipedia in inglese per chi si scrive in un altro modo o ha omonimi.
const voci = JSON.parse(readFileSync('dati/voci.json', 'utf8'));
const nomi = new Set(readdirSync('mappa/dettagli').flatMap((f) =>
  readFileSync(`mappa/dettagli/${f}`, 'utf8').split('\n').filter((r) => r.startsWith('Persone:')).flatMap((r) => r.slice(8).split(',').map((n) => n.trim()))));
const nuovi = [...nomi].filter((n) => !note[n] || process.argv.includes('--tutte'));

async function api(sito, parametri) {
  const url = `https://${sito}/w/api.php?${new URLSearchParams({ format: 'json', formatversion: 2, ...parametri })}`;
  for (let i = 0; i < 4; i++) {
    let attesa = 2;
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'knowledge-map-check/1.0' }, signal: AbortSignal.timeout(25000) });
      if (r.ok) return await r.json();
      if (r.status !== 429 && r.status < 500) throw new Error(`${sito} rifiuta la richiesta: ${r.status}`);
      attesa = Math.min(60, Number(r.headers.get('retry-after')) || 5 * (i + 1)) + 1;
    } catch (e) {
      if (e.name !== 'TimeoutError' && e.name !== 'TypeError') throw e;
    }
    await new Promise((f) => setTimeout(f, 1000 * attesa));
  }
  throw new Error(`${sito} non risponde, riprova più tardi`);
}
const anno = (e, p) => {
  const lista = e.claims?.[p] ?? [];
  const v = (lista.find((c) => c.rank === 'preferred') ?? lista[0])?.mainsnak.datavalue?.value;
  const n = v && parseInt(v.time, 10);
  if (!v || v.precision < 7 || (v.precision === 7 && n > 1800)) return null;
  return v.precision === 7 ? { anno: n, secolo: true } : { anno: n, circa: v.precision < 9 || undefined };
};

const salva = () => writeFileSync(FILE, `{\n${Object.keys(note).sort().map((n) => `${JSON.stringify(n)}: ${JSON.stringify(note[n])}`).join(',\n')}\n}\n`);

const dubbi = [], avvisi = [];
async function verifica(gruppo) {
  // Prima il titolo esatto della voce italiana, poi i suoi rinvii; chi non c'è in italiano si cerca in inglese.
  const umano = (e) => e?.claims?.P31?.some((c) => c.mainsnak.datavalue?.value.id === 'Q5');
  const trovate = {};
  async function cerca(lingua, titoli) {
    const sito = `${lingua}wiki`;
    const chiedi = async (t) => Object.values((await api('www.wikidata.org', { action: 'wbgetentities', props: 'claims|descriptions|sitelinks', sitefilter: 'itwiki|enwiki', languages: 'it|en', sites: sito, titles: t.join('|') })).entities);
    const abbina = (coppie, voci) => { for (const [n, t] of coppie) { const e = voci.find((v) => v.sitelinks?.[sito]?.title === t); if (umano(e)) trovate[n] = e; } };
    if (titoli.length) abbina(titoli, await chiedi(titoli.map(([, t]) => t)));
    const persi = titoli.filter(([n]) => !trovate[n]);
    if (!persi.length) return;
    const { redirects = [] } = (await api(`${lingua}.wikipedia.org`, { action: 'query', redirects: 1, titles: persi.map(([, t]) => t).join('|') })).query;
    const rinvii = persi.flatMap(([n, t]) => redirects.filter((r) => r.from === t).map((r) => [n, r.to]));
    if (rinvii.length) abbina(rinvii, await chiedi(rinvii.map(([, t]) => t)));
  }
  await cerca('it', gruppo.filter((n) => !voci[n]).map((n) => [n, n]));
  await cerca('en', gruppo.filter((n) => !trovate[n]).map((n) => [n, voci[n] ?? n]));
  for (const n of gruppo) {
    const e = trovate[n];
    if (!e) { dubbi.push(n); continue; }
    const frase = e.descriptions?.it?.value ?? '';
    const vita = { nascita: anno(e, 'P569'), morte: anno(e, 'P570') };
    // Se Wikidata si contraddice sulle date, o il mestiere fa pensare a un omonimo, decide una persona.
    const scritti = frase.match(/\((\d{3,4})\s*[–-]\s*(\d{3,4})\)/);
    if (scritti && (+scritti[1] !== vita.nascita?.anno || +scritti[2] !== vita.morte?.anno)) avvisi.push(`${n}: ${scritti[0]} o ${vita.nascita?.anno}–${vita.morte?.anno}?`);
    if (!frase) avvisi.push(`${n}: manca la descrizione in italiano, in inglese è «${e.descriptions?.en?.value ?? ''}»`);
    else if (/calciator|hockey|football|sacerdote|politico statunitense|attor|attric|cantant|cestist|ciclist|giocator|professore universitario/.test(frase)) avvisi.push(`${n}: «${frase}» è la persona giusta?`);
    note[n] ??= { ...vita, chi: frase.replace(/\s*\([^)]*\d[^)]*\)/, '') };
  }
  // Su Wikidata qualche morte recente è falsa: l'anno deve comparire anche nella voce inglese.
  const recenti = gruppo.filter((n) => anno(trovate[n] ?? {}, 'P570')?.anno >= 2000 && trovate[n].sitelinks.enwiki);
  if (recenti.length) {
    const { pages = [] } = (await api('en.wikipedia.org', { action: 'query', prop: 'extracts', exintro: 1, explaintext: 1, exsentences: 2, exlimit: 20, titles: recenti.map((n) => trovate[n].sitelinks.enwiki.title).join('|') })).query;
    for (const n of recenti) {
      const testo = pages.find((p) => p.title === trovate[n].sitelinks.enwiki.title)?.extract ?? '';
      const morte = anno(trovate[n], 'P570').anno;
      if (!testo.includes(morte)) avvisi.push(`${n}: morte nel ${morte}? Wikipedia dice «${testo.slice(0, 90)}»`);
    }
  }
  salva();
}
// Un gruppo piccolo alla volta: con più richieste insieme Wikidata blocca. Quelli già salvati non si ricercano.
for (let i = 0; i < nuovi.length; i += 20) await verifica(nuovi.slice(i, i + 20));
for (const n of Object.keys(note)) if (!nomi.has(n)) delete note[n];
salva();
console.log(`${Object.keys(note).length} persone verificate, ${nuovi.length} cercate ora.`);
if (avvisi.length) console.log(`Da guardare:\n${avvisi.join('\n')}`);
if (dubbi.length) { console.error(`Da correggere, non trovate come persone:\n${dubbi.join('\n')}`); process.exitCode = 1; }
