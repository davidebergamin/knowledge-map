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
  conta: (d: number, v: string, p: string) => `${d} discipline, ${v} voci, ${p} persone.`,
  apri: 'Apri una disciplina.',
  tutte: 'Tutte le discipline',
  descrizioneDisciplina: (n: string, r: string) => `Com'è fatta la disciplina «${n}»: ${r}.`,
  rami: (n: string) => `Rami e argomenti: ${n}`,
  lePersone: 'Persone importanti',
  descrizioneArgomento: (a: string, d: string, r: string) => `Cosa c'è dentro «${a}» (${d}): ${r}.`,
  concetti: (n: string) => `Concetti e persone: ${n}`,
  persone: 'Persone',
  titoloPersone: (n: string) => `${n}, le persone`,
  descrizionePersone: (n: string) => `Le persone dietro la disciplina «${n}», in ordine di tempo.`,
  scelte: (s: number, r: number) => `Le ${s} che tornano in più argomenti. Le altre ${r} sono dentro i loro.`,
  epoche: ['Antichità', 'Medioevo', 'Cinquecento e Seicento', 'Settecento', 'Primo Ottocento', 'Secondo Ottocento', 'Primo Novecento', 'Dal 1950 a oggi'],
  stessi: 'Stessi argomenti',
  descrizionePersona: (p: string) => `${p}: i suoi argomenti sulla mappa della conoscenza umana.`,
  collegate: (n: string) => `Argomenti e persone collegate: ${n}`,
  dove: 'Dove sei',
  struttura: 'Argomenti',
  percorso: 'Da dove iniziare',
  viste: 'Viste',
  titoloPercorso: (n: string) => `${n}, il percorso`,
  descrizionePercorso: (n: string) => `Da dove si comincia in «${n}» e cosa serve prima di ogni argomento, dalle basi in poi.`,
  basi: 'Si parte dalle basi.',
  passa: 'Passa sopra un argomento per vedere cosa serve prima. Clicca per aprirlo.',
  tocca: 'Tocca un argomento per aprirlo.',
  leggiWikipedia: 'Leggi su Wikipedia',
  cerca: 'Cerca in tutta la mappa',
  risultati: 'Risultati',
  ingrandimento: 'Ingrandimento',
  ingrandisci: 'Ingrandisci',
  rimpicciolisci: 'Rimpicciolisci',
  altraLingua: 'English',
};
const en: typeof it = {
  mappa: 'Human knowledge',
  inizio: 'All subjects',
  titolo: (n) => `${n}, the map`,
  titoloHome: 'The map of human knowledge',
  descrizioneHome: (d, v) => `Everything we know on a single map: ${d} disciplines and ${v} entries.`,
  conta: (d, v, p) => `${d} disciplines, ${v} entries, ${p} people.`,
  apri: 'Open a discipline.',
  tutte: 'All disciplines',
  descrizioneDisciplina: (n, r) => `How ${n} is organised: ${r}.`,
  rami: (n) => `Branches and topics: ${n}`,
  lePersone: 'Key people',
  descrizioneArgomento: (a, d, r) => `What is inside ${a} (${d}): ${r}.`,
  concetti: (n) => `Concepts and people: ${n}`,
  persone: 'People',
  titoloPersone: (n) => `${n}, the people`,
  descrizionePersone: (n) => `The people behind ${n}, in order of time.`,
  scelte: (s, r) => `The ${s} who appear in several topics. The other ${r} are inside theirs.`,
  epoche: ['Antiquity', 'Middle Ages', '16th and 17th centuries', '18th century', 'Early 19th century', 'Late 19th century', 'Early 20th century', '1950 to today'],
  stessi: 'Same topics',
  descrizionePersona: (p) => `${p}: their topics on the map of human knowledge.`,
  collegate: (n) => `Related topics and people: ${n}`,
  dove: 'Where you are',
  struttura: 'Topics',
  percorso: 'Where to start',
  viste: 'Views',
  titoloPercorso: (n) => `${n}, the path`,
  descrizionePercorso: (n) => `Where to start in ${n} and what each topic requires first, from the basics onwards.`,
  basi: 'Start from the basics.',
  passa: 'Hover over a topic to see what you need first. Click to open it.',
  tocca: 'Tap a topic to open it.',
  leggiWikipedia: 'Read on Wikipedia',
  cerca: 'Search the whole map',
  risultati: 'Results',
  ingrandimento: 'Zoom',
  ingrandisci: 'Zoom in',
  rimpicciolisci: 'Zoom out',
  altraLingua: 'Italiano',
};
export const TESTI: Record<Lingua, typeof it> = { it, en };
