// Le due lingue del sito: l'italiano sta alla radice, l'inglese sotto /en/ con gli stessi indirizzi.
export type Lingua = 'it' | 'en';
export const LINGUE: Lingua[] = ['it', 'en'];

/** Le stesse pagine in tutte le lingue, per getStaticPaths. */
export const inOgniLingua = <P extends object>(pagine: { params?: Record<string, string>; props?: P }[]) =>
  LINGUE.flatMap((lingua) => pagine.map((p) => ({ params: { ...p.params, lingua: lingua === 'it' ? undefined : lingua }, props: { ...p.props, lingua } as P & { lingua: Lingua } })));

export const via = (lingua: Lingua, href: string) => (lingua === 'it' ? href : `/${lingua}${href}`);
export const nome = (v: { nome: string; en: string }, lingua: Lingua) => (lingua === 'en' && v.en) || v.nome;
export const numero = (n: number, lingua: Lingua) => n.toLocaleString(lingua === 'it' ? 'it-IT' : 'en-GB', { useGrouping: 'always' } as Intl.NumberFormatOptions);

/** La voce di Wikipedia nella lingua della pagina o, se non c'è, nell'altra. */
export function wiki(v: { wit: string; wen: string }, lingua: Lingua) {
  const in_ = lingua === 'it' ? (v.wit ? 'it' : 'en') : v.wen ? 'en' : 'it';
  const titolo = in_ === 'it' ? v.wit : v.wen;
  return titolo ? { href: `https://${in_}.wikipedia.org/wiki/${encodeURIComponent(titolo.replace(/ /g, '_')).replace(/%2F/g, '/').replace(/%3A/g, ':')}`, lingua: in_ } : undefined;
}

export const TAPPE: Record<string, string> = {
  'Primaria e medie': 'Primary and middle school', Superiori: 'High school', Università: 'University',
  'Per cominciare': 'Getting started', Fondamenti: 'Fundamentals', Avanzati: 'Advanced',
};

const it = {
  mappa: 'La conoscenza umana',
  inizio: 'Tutte le materie',
  titolo: (n: string) => `${n}, la mappa`,
  titoloHome: 'La mappa della conoscenza umana',
  descrizioneHome: (d: number, v: string) => `Tutto quello che sappiamo in una sola mappa: ${d} discipline e ${v} voci.`,
  descrizioneDisciplina: (n: string, r: string) => `Com'è fatta la disciplina «${n}»: ${r}.`,
  lePersone: 'Persone importanti',
  descrizioneArgomento: (a: string, d: string, r: string) => `Cosa c'è dentro «${a}» (${d}): ${r}.`,
  persone: 'Persone',
  titoloPersone: (n: string) => `${n}, le persone`,
  descrizionePersone: (n: string) => `Le persone dietro la disciplina «${n}», in ordine di tempo.`,
  scelte: (s: number, r: number) => `Le ${s} che tornano in più argomenti. Le altre ${r} sono dentro i loro.`,
  epoche: ['Antichità', 'Medioevo', 'Cinquecento e Seicento', 'Settecento', 'Primo Ottocento', 'Secondo Ottocento', 'Primo Novecento', 'Dal 1950 a oggi'],
  stessi: 'Stessi argomenti',
  descrizionePersona: (p: string) => `${p}: i suoi argomenti sulla mappa della conoscenza umana.`,
  dove: 'Dove sei',
  viste: 'Viste',
  titoloPercorso: (n: string) => `${n}, il percorso`,
  descrizionePercorso: (n: string) => `Da dove si comincia in «${n}» e cosa serve prima di ogni argomento, dalle basi in poi.`,
  cerca: 'Cerca nella mappa',
  risultati: 'Risultati',
  altraLingua: 'English',
  // ——— Testi del disegno ———
  titoloTempo: (n: string) => `${n} nel tempo`,
  descrizioneTempo: (n: string) => `Quando è nato ogni argomento di «${n}», su una sola linea del tempo.`,
  contieneVista: 'Cosa contiene',
  stradaVista: 'Da dove inizio',
  tempoVista: 'Nel tempo',
  argomenti: (n: number) => (n === 1 ? '1 argomento' : `${n} argomenti`),
  wikipedia: 'Wikipedia',
  apriAlbero: 'Vedi nell’albero',
  chiudi: 'Chiudi',
  stima: 'stima',
  subito: 'Si può iniziare subito.',
  servePrima: 'Serve prima',
  contiene: 'Cosa contiene',
  poi: 'Poi si può passare a',
  dateStimate: 'Date stimate',
  oggi: 'oggi',
  anno: (a: number) => (a <= -1e6 ? `${(-a / 1e6).toLocaleString('it-IT')} mln di anni fa` : a < 0 ? `${a <= -10000 ? (-a).toLocaleString('it-IT') : -a} a.C.` : a === 1 ? '1 d.C.' : `${a}`),
  dalAl: (a: string, b: string) => `Dal ${a} al ${b}`,
  dalOggi: (a: string) => `Dal ${a} a oggi`,
  nonCaricata: 'La mappa non si è caricata. Ricarica la pagina.',
};
const en: typeof it = {
  mappa: 'Human knowledge',
  inizio: 'All subjects',
  titolo: (n) => `${n}, the map`,
  titoloHome: 'The map of human knowledge',
  descrizioneHome: (d, v) => `Everything we know on a single map: ${d} disciplines and ${v} entries.`,
  descrizioneDisciplina: (n, r) => `How ${n} is organised: ${r}.`,
  lePersone: 'Key people',
  descrizioneArgomento: (a, d, r) => `What is inside ${a} (${d}): ${r}.`,
  persone: 'People',
  titoloPersone: (n) => `${n}, the people`,
  descrizionePersone: (n) => `The people behind ${n}, in order of time.`,
  scelte: (s, r) => `The ${s} who appear in several topics. The other ${r} are inside theirs.`,
  epoche: ['Antiquity', 'Middle Ages', '16th and 17th centuries', '18th century', 'Early 19th century', 'Late 19th century', 'Early 20th century', '1950 to today'],
  stessi: 'Same topics',
  descrizionePersona: (p) => `${p}: their topics on the map of human knowledge.`,
  dove: 'Where you are',
  viste: 'Views',
  titoloPercorso: (n) => `${n}, the path`,
  descrizionePercorso: (n) => `Where to start in ${n} and what each topic requires first, from the basics onwards.`,
  cerca: 'Search the map',
  risultati: 'Results',
  altraLingua: 'Italiano',
  titoloTempo: (n) => `${n} over time`,
  descrizioneTempo: (n) => `When each topic of ${n} came about, on a single timeline.`,
  contieneVista: 'What it covers',
  stradaVista: 'Where to start',
  tempoVista: 'Over time',
  argomenti: (n) => (n === 1 ? '1 topic' : `${n} topics`),
  wikipedia: 'Wikipedia',
  apriAlbero: 'See it in the tree',
  chiudi: 'Close',
  stima: 'estimate',
  subito: 'You can start this right away.',
  servePrima: 'You need first',
  contiene: 'What it covers',
  poi: 'Then you can move on to',
  dateStimate: 'Estimated dates',
  oggi: 'today',
  anno: (a) => (a <= -1e6 ? `${-a / 1e6}m years ago` : a < 0 ? `${a <= -10000 ? (-a).toLocaleString('en-GB') : -a} BC` : a === 1 ? 'AD 1' : `${a}`),
  dalAl: (a, b) => `From ${a} to ${b}`,
  dalOggi: (a) => `From ${a} to today`,
  nonCaricata: 'The map did not load. Reload the page.',
};
export const TESTI: Record<Lingua, typeof it> = { it, en };
