// Legge la mappa dai file di testo in `mappa/` e controlla che sia scritta bene.
// `mappa/*.md`: un file per area, `# Area`, `## Disciplina`, `Ramo: argomento, argomento`.
// `dati/voci/<disciplina>.tsv`: nomi inglesi e voci di Wikipedia, da `strumenti/voci.mjs`.
// `mappa/dettagli/<disciplina>.md`: `# Disciplina`, `## Argomento`, `Ramo: concetto, concetto`, `Persone: nome, nome`.
import anagrafe from '../../dati/persone.json';
import inglesi from '../../dati/persone-inglese.json';

/** `en` è il nome inglese, `wit` e `wen` i titoli su Wikipedia in italiano e in inglese (vuoti se non ci sono). */
export interface Voce { nome: string; id: string; en: string; wit: string; wen: string }
export interface Ramo<V = Voce> { nome: string; en: string; id: string; voci: V[] }
export interface Argomento extends Voce { rami: Ramo[]; persone: string[] }
export interface Disciplina extends Voce { rami: Ramo<Argomento>[] }
export interface Area { nome: string; en: string; tinta: number; discipline: Disciplina[] }
export interface Luogo { area: Area; disciplina: Disciplina; ramo: Ramo<Argomento>; argomento: Argomento; tinta: number }
export interface Persona extends Voce { chi: string; vita: string; chiEn: string; vitaEn: string; nascita?: number; luoghi: Luogo[]; vicine: Persona[] }

export const slug = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\+/g, 'p').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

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

interface Blocco { nome: string; dove: string; rami: Ramo[]; persone: string[] }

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
      blocchi.push({ nome: riga.slice(3), dove, rami: [], persone: [] });
    } else if (riga.startsWith('# ')) {
      titolo = riga.slice(2);
    } else {
      const taglio = riga.indexOf(':');
      const blocco = blocchi.at(-1);
      if (taglio < 1 || !blocco) return void errori.push(`${dove}: riga non capita «${riga}»`);
      const nome = riga.slice(0, taglio);
      const nomi = riga.slice(taglio + 1).split(',').map((v) => v.trim());
      const casa = [slug(dettaglio ? titolo : blocco.nome), dettaglio ? blocco.nome : ''] as const;
      const persone = dettaglio && nome === 'Persone';
      if (persone && blocco.persone.length) errori.push(`${dove}: «${blocco.nome}» ha due righe «Persone:», una è un ramo e va chiamata in un altro modo`);
      const voci = nomi.map((v) => ({ nome: v, id: slug(v), ...(persone ? { en: '', wit: '', wen: '' } : estero(...casa, v)) }));
      const visti = persone ? new Set<string>() : id;
      for (const v of voci) {
        if (!v.id) errori.push(`${dove}: nome vuoto`);
        if (visti.has(v.id)) errori.push(`${dove}: «${v.nome}» compare due volte in «${blocco.nome}»`);
        visti.add(v.id);
      }
      if (persone) blocco.persone = nomi;
      else blocco.rami.push({ nome, en: estero(...casa, `${nome}:`).en, id: `ramo-${slug(nome)}`, voci });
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
    // Le tinte fanno il giro completo dei colori: aree vicine, colori vicini.
    tinta: (255 + (360 / percorsi.length) * i) % 360,
    discipline: blocchi.map((b) => ({
      nome: b.nome,
      id: slug(b.nome),
      ...estero(slug(b.nome), '', b.nome),
      rami: b.rami.map((r) => ({ ...r, voci: r.voci.map((v) => ({ ...v, rami: [], persone: [] })) })),
    })),
  };
});
export const DISCIPLINE = AREE.flatMap((area) => area.discipline.map((disciplina) => ({ area, disciplina })));

const pagine = new Set(['persone']);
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
    else Object.assign(argomento, { rami: b.rami, persone: b.persone });
  }
}

/** Ogni ramo di una disciplina ha una sfumatura del colore dell'area. */
export const sfuma = (tinta: number, i: number, quanti: number) => tinta + (i - (quanti - 1) / 2) * 11;

export const LUOGHI: Luogo[] = DISCIPLINE.flatMap(({ area, disciplina }) => disciplina.rami.flatMap((ramo, i) =>
  ramo.voci.map((argomento) => ({ area, disciplina, ramo, argomento, tinta: sfuma(area.tinta, i, disciplina.rami.length) }))));

// Le persone si scrivono solo dentro gli argomenti: le loro pagine e i legami tra loro vengono da lì.
type Data = { anno: number; circa?: boolean; secolo?: boolean } | null;
const dati = anagrafe as Record<string, { nascita: Data; morte: Data; chi: string }>;
const anno = (d: Data) => (d ? `${d.circa ? 'circa ' : ''}${Math.abs(d.anno)}${d.anno < 0 ? ' a.C.' : ''}` : '');

const ROMANI = ' I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(' ');
const secolo = (d: Data) => (d?.secolo ? ROMANI[Math.ceil(Math.abs(d.anno) / 100)] : '');

const annoEn = (d: Data) => (d ? `${d.circa ? 'c. ' : ''}${Math.abs(d.anno)}${d.anno < 0 ? ' BC' : ''}` : '');
const ordinale = (n: number) => `${n}${n > 3 && n < 21 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
const secoloEn = (d: Data) => (d?.secolo ? ordinale(Math.ceil(Math.abs(d.anno) / 100)) : '');
const estere = inglesi as Record<string, { en: string; chi: string; it: string; wen: string }>;

const persone = new Map<string, Persona>();
for (const luogo of LUOGHI) for (const scritto of luogo.argomento.persone) {
  if (!persone.has(scritto)) {
    const d = dati[scritto];
    if (!d) { errori.push(`${luogo.disciplina.nome}, ${luogo.argomento.nome}: «${scritto}» non è verificata, lancia node strumenti/persone.mjs`); continue; }
    const nome = scritto.replace(/\s*\(.*\)$/, '');
    const secoli = [...new Set([secolo(d.nascita), secolo(d.morte)])].filter(Boolean).join('–');
    const vita = secoli ? `${secoli} secolo${(d.nascita ?? d.morte)!.anno < 0 ? ' a.C.' : ''}` : d.morte ? `${anno(d.nascita)}–${anno(d.morte)}` : d.nascita ? `nascita ${anno(d.nascita)}` : '';
    const e = estere[scritto];
    if (!e) errori.push(`${luogo.disciplina.nome}, ${luogo.argomento.nome}: «${scritto}» non ha il nome inglese, lancia node strumenti/persone-inglese.mjs`);
    const secoliEn = [...new Set([secoloEn(d.nascita), secoloEn(d.morte)])].filter(Boolean).join('–');
    const vitaEn = secoliEn ? `${secoliEn} century${(d.nascita ?? d.morte)!.anno < 0 ? ' BC' : ''}` : d.morte ? `${annoEn(d.nascita)}–${annoEn(d.morte)}` : d.nascita ? `born ${annoEn(d.nascita)}` : '';
    persone.set(scritto, { nome, en: e?.en ?? nome, wit: e?.it ?? '', wen: e?.wen ?? '', chiEn: e?.chi ?? '', vitaEn, id: slug(scritto), chi: d.chi, vita, nascita: d.nascita?.anno, luoghi: [], vicine: [] });
  }
  persone.get(scritto)!.luoghi.push(luogo);
}
export const PERSONE = [...persone.values()];
for (const p of PERSONE) {
  const insieme = new Map<Persona, number>();
  for (const l of p.luoghi) for (const n of l.argomento.persone) {
    const altra = persone.get(n);
    if (altra && altra !== p) insieme.set(altra, (insieme.get(altra) ?? 0) + 1);
  }
  p.vicine = [...insieme].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([q]) => q);
}
export const persona = (scritto: string) => persone.get(scritto)!;

if (senzaInglese) console.warn(`Nomi senza inglese: ${senzaInglese}. Si completano con node strumenti/voci.mjs`);
if (errori.length) throw new Error(`La mappa ha ${errori.length} errori:\n${errori.join('\n')}`);

export const VOCI = LUOGHI.length + LUOGHI.reduce((n, l) => n + l.argomento.rami.reduce((m, r) => m + r.voci.length, 0), 0);
