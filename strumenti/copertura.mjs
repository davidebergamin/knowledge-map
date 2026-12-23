// Confronta la mappa con le voci essenziali di Wikipedia (dati/essenziali.json) e dice cosa manca.
// Una voce è sulla mappa se un nome della mappa porta proprio a quella pagina (dati/voci) o si chiama allo stesso modo.
// Le altre hanno un esito in dati/scarti.tsv: titolo, motivo, nota. I motivi:
//   altro-nome  c'è già, scritta in un altro modo: la nota dice dove («Disciplina / Argomento / Nome») e qui si controlla che ci sia
//   gruppo      caso singolo (una specie, un modello, una marca) di un gruppo che c'è: la nota dice quale, e si controlla
//   opera       singola opera o singolo oggetto troppo minuto
//   istanza     non è sapere ma un caso particolare: un'azienda, una squadra, una bandiera, un luogo
//   fuori       pagina di servizio, elenco o tema troppo generico per stare in un posto solo
// Uso: node strumenti/copertura.mjs            percentuali; esce con 1 se una voce è senza esito o uno scarto non torna
//      node strumenti/copertura.mjs Physics    voci senza esito nelle sezioni che contengono quella parola
import { existsSync, readFileSync, readdirSync } from 'node:fs';

export const MOTIVI = ['altro-nome', 'gruppo', 'opera', 'istanza', 'fuori'];
const piatto = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();

/** I nomi e i titoli di Wikipedia sulla mappa, e tutti i posti «Disciplina / Argomento / Nome». */
export function leggiMappa(base = '.') {
  const nomi = new Set(), titoli = new Set(), posti = new Set();
  const righe = (f) => readFileSync(`${base}/${f}`, 'utf8').split('\n').map((r) => r.trim()).filter(Boolean);
  const voce = (n, ...posto) => { nomi.add(piatto(n)); posti.add(piatto([...posto, n].join(' / '))); };
  for (const f of readdirSync(`${base}/mappa`).filter((n) => n.endsWith('.md'))) {
    let d;
    for (const r of righe(`mappa/${f}`)) {
      if (r.startsWith('## ')) voce(d = r.slice(3));
      else if (r.startsWith('# ')) voce(r.slice(2));
      else for (const n of r.slice(r.indexOf(':') + 1).split(',')) voce(n.trim(), d);
      if (!r.startsWith('#')) voce(r.slice(0, r.indexOf(':')), d);
    }
  }
  for (const f of readdirSync(`${base}/mappa/dettagli`)) {
    let d, a;
    for (const r of righe(`mappa/dettagli/${f}`)) {
      if (r.startsWith('## ')) a = r.slice(3);
      else if (r.startsWith('# ')) d = r.slice(2);
      else { voce(r.slice(0, r.indexOf(':')), d, a); for (const n of r.slice(r.indexOf(':') + 1).split(',')) voce(n.trim(), d, a); }
    }
  }
  for (const f of readdirSync(`${base}/dati/voci`)) for (const r of readFileSync(`${base}/dati/voci/${f}`, 'utf8').split('\n')) {
    const [, , , it, en] = r.split('\t');
    if (it) titoli.add(piatto(it));
    if (en) titoli.add(piatto(en));
  }
  return { posti, cE: (t) => titoli.has(piatto(t)) || nomi.has(piatto(t)) };
}

if (import.meta.main) {
  const { posti, cE } = leggiMappa();
  const scarti = new Map(), problemi = [];
  if (existsSync('dati/scarti.tsv')) readFileSync('dati/scarti.tsv', 'utf8').split('\n').forEach((r, i) => {
    if (!r) return;
    const [t, motivo, nota = ''] = r.split('\t');
    if (!MOTIVI.includes(motivo)) problemi.push(`dati/scarti.tsv:${i + 1}: motivo «${motivo}» sconosciuto`);
    else if (['altro-nome', 'gruppo'].includes(motivo) && !posti.has(piatto(nota))) problemi.push(`dati/scarti.tsv:${i + 1}: «${t}»: «${nota}» non è sulla mappa`);
    if (scarti.has(t)) problemi.push(`dati/scarti.tsv:${i + 1}: «${t}» compare due volte`);
    scarti.set(t, motivo);
  });

  const filtro = process.argv[2]?.toLowerCase();
  const usati = new Set(), somma = { tutte: 0, mappa: 0, senza: 0 }, motivi = Object.fromEntries(MOTIVI.map((m) => [m, 0]));
  const perc = (a, b) => `${((100 * a) / b).toFixed(1).padStart(5)}%`;
  for (const [pagina, sezioni] of Object.entries(JSON.parse(readFileSync('dati/essenziali.json', 'utf8')))) {
    const n = { tutte: 0, mappa: 0, altro: 0, scartate: 0, senza: 0 };
    for (const [sezione, voci] of Object.entries(sezioni)) {
      if (filtro && !`${pagina} ${sezione}`.toLowerCase().includes(filtro)) continue;
      const mancano = [];
      for (const v of voci) {
        n.tutte++;
        const m = scarti.get(v);
        usati.add(v);
        if (cE(v)) n.mappa++;
        else if (m) { motivi[m]++; if (m === 'altro-nome') n.altro++; else n.scartate++; }
        else { n.senza++; mancano.push(v); }
      }
      if (filtro && mancano.length) console.log(`[${sezione}: ${mancano.length} senza esito su ${voci.length}] ${mancano.join('; ')}`);
    }
    if (!n.tutte) continue;
    somma.tutte += n.tutte; somma.mappa += n.mappa + n.altro; somma.senza += n.senza;
    console.log(`${perc(n.mappa + n.altro, n.tutte)} sulla mappa, ${perc(n.tutte - n.senza, n.tutte)} con un esito  ${pagina}: ${n.tutte} voci, ${n.mappa} trovate, ${n.altro} con un altro nome, ${n.scartate} scartate, ${n.senza} senza esito`);
  }
  for (const t of scarti.keys()) if (!filtro && !usati.has(t)) problemi.push(`dati/scarti.tsv: «${t}» non è tra le voci essenziali`);
  console.log(`\nIn tutto ${somma.tutte} voci: ${perc(somma.mappa, somma.tutte)} sulla mappa, ${perc(somma.tutte - somma.senza, somma.tutte)} con un esito. Scarti: ${MOTIVI.map((m) => `${m} ${motivi[m]}`).join(', ')}`);
  if (problemi.length) console.log(`${problemi.length} problemi:\n${problemi.join('\n')}`);
  if (problemi.length || somma.senza) process.exit(1);
}
