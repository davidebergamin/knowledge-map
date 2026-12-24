// Il grafo di tutto: aree, materie, argomenti e concetti. Un concetto è un punto solo anche se sta in più argomenti: è così che le materie si toccano.
import { nome, id, altra, type Lingua } from './lingua';
import { dove } from './dati';
import { AREE, LUOGHI, type Voce } from './mappa';
import { PERCORSI } from './percorso';

const quale = (v: Voce) => v.wit || v.wen;
const materie = AREE.flatMap((a, i) => a.discipline.map((d) => ({ d, a: i })));
/** I concetti, con gli argomenti in cui stanno. `sub`: in che ramo dell'argomento. */
const concetti: { v: Voce; in_: { t: number; sub: number }[] }[] = [];
/** Coppie di argomenti: lo stesso in due materie, uno nominato dentro all'altro, uno che serve all'altro. */
const coppie: [number, number][] = [];

const diNome = new Map<string, number[]>(), indice = new Map(LUOGHI.map((l, i) => [l.argomento, i]));
LUOGHI.forEach((l, i) => { const k = quale(l.argomento); if (k) diNome.set(k, [...(diNome.get(k) ?? []), i]); });
const viste = new Set<string>(), lega = (a: number, b: number) => { const k = a < b ? `${a} ${b}` : `${b} ${a}`; if (a !== b && !viste.has(k)) { viste.add(k); coppie.push([a, b]); } };
for (const stessi of diNome.values()) for (let i = 1; i < stessi.length; i++) lega(stessi[0], stessi[i]);
const noti = new Map<string, number>();
LUOGHI.forEach((l, t) => l.argomento.rami.forEach((r, sub) => r.voci.forEach((v) => {
  const k = quale(v), altri = (k && diNome.get(k)) || [];
  if (altri.length) { const vicini = altri.filter((x) => LUOGHI[x].disciplina === l.disciplina); (vicini.length ? vicini : altri).forEach((x) => lega(t, x)); return; }
  let c = k ? noti.get(k) : undefined;
  if (c === undefined) { c = concetti.push({ v, in_: [] }) - 1; if (k) noti.set(k, c); }
  if (!concetti[c].in_.some((x) => x.t === t)) concetti[c].in_.push({ t, sub });
})));
for (const p of PERCORSI.values()) for (const x of p.nodi) if (!x.altra) for (const q of x.prima) lega(indice.get(q.luogo.argomento)!, indice.get(x.luogo.argomento)!);

// Prima i concetti di più argomenti, poi quelli di uno solo, argomento per argomento: di questi basta sapere quanti sono.
const condivisi = concetti.filter((c) => c.in_.length > 1), soli = concetti.filter((c) => c.in_.length === 1).sort((x, y) => x.in_[0].t - y.in_[0].t || x.in_[0].sub - y.in_[0].sub);
const petali = LUOGHI.map((l) => l.argomento.rami.map(() => 0));
for (const { in_: [x] } of soli) petali[x.t][x.sub]++;

/** Solo numeri, uguali in tutte le lingue: servono a trovare i posti. */
export const forma = {
  aree: AREE.length,
  materie: materie.map((m) => m.a),
  argomenti: LUOGHI.map((l) => materie.findIndex((m) => m.d === l.disciplina)),
  petali: petali.map((p) => p.reduce((s, n) => s + n, 0)),
  condivisi: condivisi.map((c) => c.in_.map((x) => x.t)),
  coppie,
};

export interface DatoGrafo {
  /** Nome, indirizzo nell'altra lingua, colore. */
  a: [string, string, string][];
  /** Nome, indirizzo nell'altra lingua, area, voce di Wikipedia. */
  m: [string, string, number, string][];
  /** Nome, indirizzo nell'altra lingua, materia, ramo, quanti concetti solo suoi in ogni suo ramo, voce di Wikipedia se non ha lo stesso titolo. */
  t: [string, string, number, number, number[], string?][];
  /** I concetti di più argomenti: ogni argomento per 16, più il ramo. */
  s: number[][];
  /** Coppie di argomenti, in fila. */
  e: number[];
}
export function datiGrafo(lingua: Lingua): DatoGrafo {
  const n = (v: Nomi) => nome(v, lingua), o = (v: Nomi) => id(v, altra(lingua));
  return {
    a: AREE.map((a) => [n(a), o(a), a.colore]),
    m: materie.map(({ d, a }) => [n(d), o(d), a, dove(d, lingua)]),
    t: LUOGHI.map((l, i) => [n(l.argomento), o(l.argomento), forma.argomenti[i], l.disciplina.rami.indexOf(l.ramo), petali[i], ...voce(l.argomento, lingua)]),
    s: condivisi.map((c) => c.in_.map((x) => x.t * 16 + x.sub)),
    e: coppie.flat(),
  };
}
type Nomi = { nome: string; en: string };
/** Niente se la voce di Wikipedia ha lo stesso titolo. */
const voce = (v: Voce, lingua: Lingua): [string?] => { const d = dove(v, lingua); return d === nome(v, lingua) ? [] : [d]; };
/** I nomi dei concetti pesano: si scaricano dopo, quando il grafo si vede già. */
export const vociGrafo = (lingua: Lingua) => [...condivisi, ...soli].map(({ v }) => { const w = voce(v, lingua); return w.length ? [nome(v, lingua), ...w] : nome(v, lingua); });
