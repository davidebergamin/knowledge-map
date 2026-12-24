// Il grafo dice come si toccano le materie: un'idea in comune è una voce di Wikipedia che sta in argomenti diversi.
import essenziali from '../../data/vital-articles.json';
import { slug } from './slug';
import { nome, id, altra, type Lingua } from './lingua';
import { dove, type Dove } from './dati';
import { AREE, LUOGHI, type Voce } from './mappa';

type Nomi = { nome: string; en: string };
const materie = AREE.flatMap((a, i) => a.discipline.map((d) => ({ d, a: i })));
const materiaDi = new Map(materie.map((m, i) => [m.d, i])), DI = LUOGHI.map((l) => materiaDi.get(l.disciplina)!);
const note = new Set<string>();
(function cerca(x: unknown) { if (typeof x === 'string') note.add(x); else if (x && typeof x === 'object') Object.values(x).forEach(cerca); })(essenziali);

interface Idea { v: Voce; t: number[]; m: number[]; nota: boolean }
const tutte = new Map<string, { v: Voce; t: Set<number> }>();
LUOGHI.forEach((l, t) => [l.argomento as Voce, ...l.argomento.rami.flatMap((r) => r.voci)].forEach((v) => {
  const k = v.wen || v.wit;
  if (!k) return;
  const c = tutte.get(k);
  if (c) c.t.add(t); else tutte.set(k, { v, t: new Set([t]) });
}));
const IDEE: Idea[] = [...tutte].filter(([, c]) => c.t.size > 1).map(([k, { v, t }]) => ({ v, t: [...t], m: [...new Set([...t].map((x) => DI[x]))], nota: note.has(k) }))
  // Prima le idee più note e, tra pari, quelle di poche materie: sono quelle che spiegano un legame.
  .sort((a, b) => +b.nota - +a.nota || a.m.length - b.m.length);
const COMUNI = IDEE.filter((i) => i.m.length > 1);

const peso = materie.map(({ d }) => new Set(d.rami.flatMap((r) => r.voci.flatMap((a) => [a as Voce, ...a.rami.flatMap((x) => x.voci)])).map((v) => v.wen || v.wit || v.id)).size);
const coppie = new Map<number, Idea[]>();
for (const i of COMUNI) for (const a of i.m) for (const b of i.m) if (a < b) { const k = a * 1000 + b; const c = coppie.get(k); if (c) c.push(i); else coppie.set(k, [i]); }
const fili = [...coppie].map(([k, idee]) => { const a = Math.floor(k / 1000), b = k % 1000; return { a, b, idee, forza: idee.length / Math.sqrt(peso[a] * peso[b]) }; }).sort((x, y) => y.forza - x.forza);
/** Di tutti i legami si disegnano quelli che contano: i tre più forti di ogni materia, tenendo conto di quanto è grande. */
const scelti = new Set(materie.flatMap((_, i) => fili.filter((f) => f.a === i || f.b === i).slice(0, 3)));
const areeDi = (i: Idea) => new Set(i.m.map((m) => materie[m].a)).size;
const ponti = [...COMUNI].sort((a, b) => areeDi(b) - areeDi(a) || b.m.length - a.m.length).slice(0, 50);

export interface DatoGrafo {
  /** Quante idee stanno in più materie. */
  q: number;
  /** Nome, indirizzo nell'altra lingua, colore. */
  a: [string, string, string][];
  /** Nome, indirizzo nell'altra lingua, area, Wikipedia, quante voci, quante idee in comune con altre materie. */
  m: [string, string, number, Dove, number, number][];
  /** Due materie, quante idee in comune e quanto è forte il legame; tre idee per i legami che si disegnano. */
  c: [number, number, number, number, string[]?][];
  /** Le idee che tornano in più aree: nome, dove sta, dove sta nell'altra lingua, Wikipedia, materie. */
  p: [string, string, string, Dove, number[]][];
}
export function datiGrafo(lingua: Lingua): DatoGrafo {
  const n = (v: Nomi) => nome(v, lingua), o = altra(lingua);
  const posto = (i: Idea, l: Lingua) => `${id(LUOGHI[i.t[0]].disciplina, l)}/${id(LUOGHI[i.t[0]].argomento, l)}/${id(i.v, l)}`;
  return {
    q: COMUNI.length,
    a: AREE.map((a) => [n(a), id(a, o), a.colore]),
    m: materie.map(({ d, a }, i) => [n(d), id(d, o), a, dove(d, lingua), peso[i], COMUNI.filter((x) => x.m.includes(i)).length]),
    c: fili.map((f) => [f.a, f.b, f.idee.length, Math.round(f.forza * 1000), ...(scelti.has(f) ? [f.idee.slice(0, 3).map((i) => n(i.v))] : [])] as DatoGrafo['c'][number]),
    p: ponti.map((i) => [n(i.v), posto(i, lingua), posto(i, o), dove(i.v, lingua), i.m]),
  };
}
export interface DatoLegami {
  /** I rami di questa materia. */
  r: string[];
  /** Gli argomenti nominati qui: nome, indirizzo nell'altra lingua, materia, ramo, Wikipedia. */
  t: [string, string, number, number, Dove][];
  /** Le idee che stanno in un argomento di questa materia e in almeno un altro: nome, indirizzo nell'altra lingua, Wikipedia, argomenti. Le più note vengono prima. */
  i: [string, string, Dove, number[]][];
}
/** I legami di una materia, idea per idea. */
export function datiLegami(indice: number, lingua: Lingua): DatoLegami {
  const t: DatoLegami['t'] = [], qui = new Map<number, number>();
  const arg = (x: number) => { let k = qui.get(x); if (k === undefined) { const l = LUOGHI[x]; qui.set(x, (k = t.push([nome(l.argomento, lingua), id(l.argomento, altra(lingua)), DI[x], l.disciplina.rami.indexOf(l.ramo), dove(l.argomento, lingua)]) - 1)); } return k; };
  LUOGHI.forEach((_, x) => { if (DI[x] === indice) arg(x); });
  const i = IDEE.filter((x) => x.m.includes(indice)).map((x) => { const o = id(x.v, altra(lingua)), n = nome(x.v, lingua); return [n, o === slug(n) ? '' : o, dove(x.v, lingua), x.t.map(arg)] as DatoLegami['i'][number]; });
  return { r: materie[indice].d.rami.map((r) => nome(r, lingua)), t, i };
}
