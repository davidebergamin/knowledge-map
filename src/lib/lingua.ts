// Le due lingue del sito: l'italiano sta alla radice, l'inglese sotto /en/. Gli indirizzi si ricavano dai nomi, ognuno nella sua lingua.
import { slug } from './slug';
export type Lingua = 'it' | 'en';
export const LINGUE: Lingua[] = ['it', 'en'];

/** Le stesse pagine in tutte le lingue, per getStaticPaths. */
export const inOgniLingua = <P extends object>(pagine: (lingua: Lingua) => { params?: Record<string, string>; props?: P }[]) =>
  LINGUE.flatMap((lingua) => pagine(lingua).map((p) => ({ params: { ...p.params, lingua: lingua === 'it' ? undefined : lingua }, props: { ...p.props, lingua } as P & { lingua: Lingua } })));

export const via = (lingua: Lingua, href: string) => (lingua === 'it' ? href : `/${lingua}${href}`);
export const nome = (v: { nome: string; en: string }, lingua: Lingua) => (lingua === 'en' && v.en) || v.nome;
/** La fine dell'indirizzo di una voce, e quella di un ramo, che sta dopo il cancelletto. */
export const id = (v: { nome: string; en: string }, lingua: Lingua) => slug(nome(v, lingua));
export const idRamo = (v: { nome: string; en: string }, lingua: Lingua) => `${lingua === 'it' ? 'ramo' : 'branch'}-${id(v, lingua)}`;
/** L'indirizzo di «Dalle basi all'avanzato», dentro a una materia. */
export const PERCORSO = { it: 'percorso', en: 'path' };
export const altra = (lingua: Lingua): Lingua => (lingua === 'it' ? 'en' : 'it');
export const numero = (n: number, lingua: Lingua) => n.toLocaleString(lingua === 'it' ? 'it-IT' : 'en-GB', { useGrouping: 'always' } as Intl.NumberFormatOptions);

/** La voce di Wikipedia nella lingua della pagina o, se non c'è, nell'altra. */
export function wiki(v: { wit: string; wen: string }, lingua: Lingua) {
  const in_ = lingua === 'it' ? (v.wit ? 'it' : 'en') : v.wen ? 'en' : 'it';
  const titolo = in_ === 'it' ? v.wit : v.wen;
  return titolo ? { href: `https://${in_}.wikipedia.org/wiki/${encodeURIComponent(titolo.replace(/ /g, '_')).replace(/%2F/g, '/').replace(/%3A/g, ':')}`, lingua: in_ } : undefined;
}

export const TAPPE: Record<string, string> = {
  Base: 'Basic', Intermedio: 'Intermediate', Avanzato: 'Advanced',
};

/** Il nome del sito, uguale nelle due lingue. */
export const NOME = 'Knowledge map';

const it = {
  mappa: 'La conoscenza umana',
  inizio: 'Tutte le materie',
  titolo: (n: string) => `${n}, la mappa`,
  titoloHome: `${NOME}, la mappa della conoscenza umana`,
  descrizioneHome: (d: number, v: string) => `Tutto quello che sappiamo in una sola mappa: ${d} discipline e ${v} voci.`,
  descrizioneDisciplina: (n: string, r: string) => `Com'è fatta la disciplina «${n}»: ${r}.`,
  descrizioneArgomento: (a: string, d: string, r: string) => `Cosa c'è dentro «${a}» (${d}): ${r}.`,
  dove: 'Dove sei',
  numeri: 'Quante cose ci sono',
  conta: { aree: ['area', 'aree'], materie: ['materia', 'materie'], rami: ['ramo', 'rami'], argomenti: ['argomento', 'argomenti'], concetti: ['concetto', 'concetti'], idee: ['idea in comune', 'idee in comune'], legate: ['materia legata', 'materie legate'] },
  viste: 'Viste',
  forma: 'Visualizzazione',
  forme: { raggiera: 'Raggiera', fibre: 'Fibre', atlante: 'Atlante', metro: 'Metropolitana', grafo: 'Grafo', grafo3d: 'Grafo 3D' },
  grafo: {
    materie: 'Materie legate', comuni: 'Idee comuni',
    comeMaterie: 'Più il filo è spesso, più idee hanno in comune. Tocca un filo per sapere quali.', comeComuni: 'Le idee che tornano in più campi, con il numero di materie.',
    con: 'Confronta con…', note: 'Di ogni tema si vedono le idee più note.', niente: (a: string, b: string, c: string) => `${a} e ${b} si toccano poco: le unisce soprattutto ${c}.`,
  },
  titoloPercorso: (n: string) => `${n}, dalle basi all’avanzato`,
  descrizionePercorso: (n: string) => `Da dove si comincia in «${n}» e cosa serve prima di ogni argomento, dalle basi in poi.`,
  cerca: 'Cerca nella mappa',
  risultati: 'Risultati',
  altraLingua: 'English',
  // ——— Testi del disegno ———
  contieneVista: 'Cosa contiene',
  stradaVista: 'Dalle basi all’avanzato',
  wikipedia: 'Wikipedia',
  leggi: 'Leggi su Wikipedia',
};
const en: typeof it = {
  mappa: 'Human knowledge',
  inizio: 'All subjects',
  titolo: (n) => `${n}, the map`,
  titoloHome: `${NOME}, everything humans know`,
  descrizioneHome: (d, v) => `Everything we know on a single map: ${d} disciplines and ${v} entries.`,
  descrizioneDisciplina: (n, r) => `How ${n} is organised: ${r}.`,
  descrizioneArgomento: (a, d, r) => `What is inside ${a} (${d}): ${r}.`,
  dove: 'Where you are',
  numeri: 'How much there is',
  conta: { aree: ['area', 'areas'], materie: ['subject', 'subjects'], rami: ['branch', 'branches'], argomenti: ['topic', 'topics'], concetti: ['concept', 'concepts'], idee: ['shared idea', 'shared ideas'], legate: ['linked subject', 'linked subjects'] },
  viste: 'Views',
  forma: 'Visualisation',
  forme: { raggiera: 'Radial', fibre: 'Fibres', atlante: 'Atlas', metro: 'Metro map', grafo: 'Graph', grafo3d: '3D graph' },
  grafo: {
    materie: 'Linked subjects', comuni: 'Shared ideas',
    comeMaterie: 'The thicker the line, the more ideas they share. Touch a line to see which.', comeComuni: 'Ideas that return across fields, with the number of subjects.',
    con: 'Compare with…', note: 'Each theme shows its best-known ideas.', niente: (a, b, c) => `${a} and ${b} have little in common: ${c} is their strongest bridge.`,
  },
  titoloPercorso: (n) => `${n}, from basics to advanced`,
  descrizionePercorso: (n) => `Where to start in ${n} and what each topic requires first, from the basics onwards.`,
  cerca: 'Search the map',
  risultati: 'Results',
  altraLingua: 'Italiano',
  contieneVista: 'What it covers',
  stradaVista: 'From basics to advanced',
  wikipedia: 'Wikipedia',
  leggi: 'Read on Wikipedia',
};
export const TESTI: Record<Lingua, typeof it> = { it, en };
