// Legge la mappa dai file di testo in `map/`, scritti in inglese, e controlla che siano scritti bene. Gli errori sono in inglese: li legge chi contribuisce.
// `map/*.md`: un file per area, `# Area`, `## Subject`, `Branch: topic, topic`.
// `map/topics/<subject>.md`: `# Subject`, `## Topic`, `Branch: concept, concept`.
// `data/names/<subject>.tsv`: nomi italiani e voci di Wikipedia, da `tools/names.mjs`. Gli indirizzi del sito vengono dai nomi, ognuno nella sua lingua.
import { split } from './names.mjs';
import { slug } from './slug';

/** `nome` è il nome italiano, `en` quello inglese, `wit` e `wen` i titoli su Wikipedia in italiano e in inglese (vuoti se non ci sono). */
export interface Voce { nome: string; id: string; en: string; wit: string; wen: string }
export interface Ramo<V = Voce> { nome: string; en: string; id: string; voci: V[] }
export interface Argomento extends Voce { rami: Ramo[] }
export interface Disciplina extends Voce { rami: Ramo<Argomento>[] }
export interface Area { nome: string; en: string; colore: string; discipline: Disciplina[] }
export interface Luogo { area: Area; disciplina: Disciplina; ramo: Ramo<Argomento>; argomento: Argomento }

export { slug };

const aree = import.meta.glob<string>('../../map/*.md', { query: '?raw', import: 'default', eager: true });
const dettagli = import.meta.glob<string>('../../map/topics/*.md', { query: '?raw', import: 'default', eager: true });
const errori: string[] = [];

const tabelle = import.meta.glob<string>('../../data/names/*.tsv', { query: '?raw', import: 'default', eager: true });
const righe = new Map(Object.entries(tabelle).map(([f, t]) => [f.split('/').at(-1)!.slice(0, -4), t.split('\n').filter(Boolean).map((r) => r.split('\t'))]));
const areeIt = new Map(righe.get('areas')!.map(([en, it]) => [en, it]));
righe.delete('areas');
const voci = new Map([...righe].map(([f, t]) => [f, new Map(t.map(([sezione, en, nome, wen, wit]) => [`${sezione}\t${en}`, { nome, wit, wen }]))]));
let senzaItaliano = 0;
/** Il nome italiano e le voci di Wikipedia di un nome inglese. */
const voce = (disciplina: string, sezione: string, en: string) => {
  const v = voci.get(disciplina)?.get(`${sezione}\t${en}`) ?? { nome: '', wit: '', wen: '' };
  if (!v.nome) senzaItaliano++;
  return { ...v, nome: v.nome || en, en };
};

// Un colore per area, abbastanza scuro da reggere il testo bianco.
const COLORI = ['#2463d6', '#0b8290', '#378a2c', '#d5385c', '#566783', '#8649cc', '#a86d00', '#ad4a2c', '#4f4bc6', '#bd3192', '#c94a10', '#0a855a'];

interface Blocco { nome: string; dove: string; rami: Ramo[] }

// I due tipi di file hanno la stessa forma: un titolo, dei blocchi `##` e una riga per ramo.
function leggi(percorso: string, testo: string, dettaglio = false) {
  const blocchi: Blocco[] = [];
  let titolo = '';
  let id = new Set<string>();
  testo.split('\n').forEach((riga, n) => {
    const dove = `${percorso.split('map/')[1]}:${n + 1}`;
    riga = riga.trim();
    if (!riga) return;
    if (riga.startsWith('## ')) {
      id = new Set();
      blocchi.push({ nome: riga.slice(3), dove, rami: [] });
    } else if (riga.startsWith('# ')) {
      titolo = riga.slice(2);
    } else {
      const taglio = riga.indexOf(':');
      const blocco = blocchi.at(-1);
      if (taglio < 1 || !blocco) return void errori.push(`${dove}: cannot read “${riga}”`);
      const nome = riga.slice(0, taglio);
      const nomi = split(riga.slice(taglio + 1));
      const casa = [slug(dettaglio ? titolo : blocco.nome), dettaglio ? blocco.nome : ''] as const;
      const voci = nomi.map((n) => { const v = voce(...casa, n); return { ...v, id: slug(v.nome) }; });
      for (const v of voci) {
        if (!v.id) errori.push(`${dove}: empty name`);
        if (id.has(v.id)) errori.push(`${dove}: “${v.en}” (${v.nome}) appears twice in “${blocco.nome}”`);
        id.add(v.id);
      }
      const it = voce(...casa, `${nome}:`).nome.replace(/:$/, '');
      blocco.rami.push({ nome: it, en: nome, id: `ramo-${slug(it)}`, voci });
    }
  });
  if (!titolo) errori.push(`${percorso}: the title is missing`);
  for (const b of blocchi) if (b.rami.length < 3) errori.push(`${b.dove}: “${b.nome}” has fewer than 3 branches`);
  return { titolo, blocchi };
}

const percorsi = Object.keys(aree).sort();
export const AREE: Area[] = percorsi.map((percorso, i) => {
  const { titolo, blocchi } = leggi(percorso, aree[percorso]);
  return {
    nome: areeIt.get(titolo) ?? titolo,
    en: titolo,
    colore: COLORI[i],
    discipline: blocchi.map((b) => {
      const v = voce(slug(b.nome), '', b.nome);
      return { ...v, id: slug(v.nome), rami: b.rami.map((r) => ({ ...r, voci: r.voci.map((v) => ({ ...v, rami: [] })) })) };
    }),
  };
});
export const DISCIPLINE = AREE.flatMap((area) => area.discipline.map((disciplina) => ({ area, disciplina })));

const pagine = new Set(['persone', 'en']);
for (const { disciplina: d } of DISCIPLINE) {
  if (pagine.has(d.id)) errori.push(`The subject “${d.en}” is already on the map`);
  pagine.add(d.id);
}

for (const [percorso, testo] of Object.entries(dettagli)) {
  const { titolo, blocchi } = leggi(percorso, testo, true);
  const disciplina = DISCIPLINE.find((d) => d.disciplina.en === titolo)?.disciplina;
  if (!disciplina) { errori.push(`${percorso}: the subject “${titolo}” is not on the map`); continue; }
  const argomenti = new Map(disciplina.rami.flatMap((r) => r.voci).map((a) => [a.en, a]));
  for (const b of blocchi) {
    const argomento = argomenti.get(b.nome);
    if (!argomento) errori.push(`${b.dove}: “${b.nome}” is not a topic of ${titolo}`);
    else if (argomento.rami.length) errori.push(`${b.dove}: “${b.nome}” appears twice`);
    else Object.assign(argomento, { rami: b.rami });
  }
}

export const LUOGHI: Luogo[] = DISCIPLINE.flatMap(({ area, disciplina }) => disciplina.rami.flatMap((ramo) => ramo.voci.map((argomento) => ({ area, disciplina, ramo, argomento }))));

// Gli indirizzi vengono dai nomi: in ogni lingua devono essere diversi, e «path» è già la vista dei livelli.
for (const lingua of ['nome', 'en'] as const) {
  const unici = (dove: string, v: Voce[]) => v.forEach((x, i) => { if (['percorso', 'path'].includes(slug(x[lingua])) || v.findIndex((y) => slug(y[lingua]) === slug(x[lingua])) !== i) errori.push(`${dove}: the address of “${x.en}” (${x.nome}) is already taken`); });
  unici('map', DISCIPLINE.map((d) => d.disciplina));
  for (const { disciplina: d } of DISCIPLINE) unici(d.en, d.rami.flatMap((r) => r.voci));
}
if (senzaItaliano) console.warn(`Names without Italian: ${senzaItaliano}. Add them with node tools/names.mjs`);
if (errori.length) throw new Error(`The map has ${errori.length} errors:\n${errori.join('\n')}`);

export const VOCI = LUOGHI.length + LUOGHI.reduce((n, l) => n + l.argomento.rami.reduce((m, r) => m + r.voci.length, 0), 0);
