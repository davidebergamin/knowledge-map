// Legge la mappa dai file di testo in `mappa/` e controlla che sia scritta bene.
// `mappa/*.md`: un file per area, `# Area`, `## Disciplina`, `Ramo: argomento, argomento`.
// `dati/voci/<disciplina>.tsv`: nomi inglesi e voci di Wikipedia, da `strumenti/voci.mjs`.
// `mappa/dettagli/<disciplina>.md`: `# Disciplina`, `## Argomento`, `Ramo: concetto, concetto`.
import { slug } from './slug';

/** `en` è il nome inglese, `wit` e `wen` i titoli su Wikipedia in italiano e in inglese (vuoti se non ci sono). */
export interface Voce { nome: string; id: string; en: string; wit: string; wen: string }
export interface Ramo<V = Voce> { nome: string; en: string; id: string; voci: V[] }
export interface Argomento extends Voce { rami: Ramo[] }
export interface Disciplina extends Voce { rami: Ramo<Argomento>[] }
export interface Area { nome: string; en: string; colore: string; discipline: Disciplina[] }
export interface Luogo { area: Area; disciplina: Disciplina; ramo: Ramo<Argomento>; argomento: Argomento }

export { slug };

const aree = import.meta.glob<string>('../../mappa/*.md', { query: '?raw', import: 'default', eager: true });
const dettagli = import.meta.glob<string>('../../mappa/dettagli/*.md', { query: '?raw', import: 'default', eager: true });
const errori: string[] = [];

const tabelle = import.meta.glob<string>('../../dati/voci/*.tsv', { query: '?raw', import: 'default', eager: true });
const voci = new Map(Object.entries(tabelle).map(([f, t]) => [f.split('/').at(-1)!.slice(0, -4), new Map(t.split('\n').filter(Boolean).map((r) => {
  const [sezione, nome, en, wit, wen] = r.split('\t');
  return [`${sezione}\t${nome}`, { en, wit, wen }];
}))]));
let senzaInglese = 0;
const estero = (disciplina: string, sezione: string, nome: string) => {
  const v = voci.get(disciplina)?.get(`${sezione}\t${nome}`) ?? { en: '', wit: '', wen: '' };
  if (!v.en) senzaInglese++;
  return v;
};
const AREE_EN = ['Mathematics and computing', 'Physics, chemistry and Earth science', 'Biology', 'Medicine and health', 'Engineering and technology', 'Psychology and social sciences', 'Economics and law', 'History and archaeology', 'Philosophy and religion', 'Languages and literature', 'Art, music and entertainment', 'Crafts and everyday life'];

// Un colore per area, abbastanza scuro da reggere il testo bianco.
const COLORI = ['#2463d6', '#0b8290', '#378a2c', '#d5385c', '#566783', '#8649cc', '#a86d00', '#ad4a2c', '#4f4bc6', '#bd3192', '#c94a10', '#0a855a'];

interface Blocco { nome: string; dove: string; rami: Ramo[] }

// I due tipi di file hanno la stessa forma: un titolo, dei blocchi `##` e una riga per ramo.
function leggi(percorso: string, testo: string, dettaglio = false) {
  const blocchi: Blocco[] = [];
  let titolo = '';
  let id = new Set<string>();
  testo.split('\n').forEach((riga, n) => {
    const dove = `${percorso.split('mappa/')[1]}:${n + 1}`;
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
      if (taglio < 1 || !blocco) return void errori.push(`${dove}: riga non capita «${riga}»`);
      const nome = riga.slice(0, taglio);
      const nomi = riga.slice(taglio + 1).split(',').map((v) => v.trim());
      const casa = [slug(dettaglio ? titolo : blocco.nome), dettaglio ? blocco.nome : ''] as const;
      const voci = nomi.map((v) => ({ nome: v, id: slug(v), ...estero(...casa, v) }));
            for (const v of voci) {
        if (!v.id) errori.push(`${dove}: nome vuoto`);
        if (id.has(v.id)) errori.push(`${dove}: «${v.nome}» compare due volte in «${blocco.nome}»`);
        id.add(v.id);
      }
      blocco.rami.push({ nome, en: estero(...casa, `${nome}:`).en, id: `ramo-${slug(nome)}`, voci });
    }
  });
  if (!titolo) errori.push(`${percorso}: manca il titolo`);
  for (const b of blocchi) if (b.rami.length < 3) errori.push(`${b.dove}: «${b.nome}» ha meno di 3 rami`);
  return { titolo, blocchi };
}

const percorsi = Object.keys(aree).sort();
export const AREE: Area[] = percorsi.map((percorso, i) => {
  const { titolo, blocchi } = leggi(percorso, aree[percorso]);
  return {
    nome: titolo,
    en: AREE_EN[i],
    colore: COLORI[i],
    discipline: blocchi.map((b) => ({
      nome: b.nome,
      id: slug(b.nome),
      ...estero(slug(b.nome), '', b.nome),
      rami: b.rami.map((r) => ({ ...r, voci: r.voci.map((v) => ({ ...v, rami: [] })) })),
    })),
  };
});
export const DISCIPLINE = AREE.flatMap((area) => area.discipline.map((disciplina) => ({ area, disciplina })));

const pagine = new Set(['persone', 'en']);
for (const { disciplina: d } of DISCIPLINE) {
  if (pagine.has(d.id)) errori.push(`La disciplina «${d.nome}» esiste già`);
  pagine.add(d.id);
}

for (const [percorso, testo] of Object.entries(dettagli)) {
  const { titolo, blocchi } = leggi(percorso, testo, true);
  const disciplina = DISCIPLINE.find((d) => d.disciplina.nome === titolo)?.disciplina;
  if (!disciplina) { errori.push(`${percorso}: la disciplina «${titolo}» non è sulla mappa`); continue; }
  const argomenti = new Map(disciplina.rami.flatMap((r) => r.voci).map((a) => [a.nome, a]));
  for (const b of blocchi) {
    const argomento = argomenti.get(b.nome);
    if (!argomento) errori.push(`${b.dove}: «${b.nome}» non è tra gli argomenti di ${titolo}`);
    else if (argomento.rami.length) errori.push(`${b.dove}: «${b.nome}» compare due volte`);
    else Object.assign(argomento, { rami: b.rami });
  }
}

export const LUOGHI: Luogo[] = DISCIPLINE.flatMap(({ area, disciplina }) => disciplina.rami.flatMap((ramo) => ramo.voci.map((argomento) => ({ area, disciplina, ramo, argomento }))));

if (senzaInglese) console.warn(`Nomi senza inglese: ${senzaInglese}. Si completano con node strumenti/voci.mjs`);
if (errori.length) throw new Error(`La mappa ha ${errori.length} errori:\n${errori.join('\n')}`);

export const VOCI = LUOGHI.length + LUOGHI.reduce((n, l) => n + l.argomento.rami.reduce((m, r) => m + r.voci.length, 0), 0);
