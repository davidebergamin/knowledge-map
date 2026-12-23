// I dati che il browser scarica per disegnare: uno per l'inizio e uno per disciplina, in ogni lingua. Devono pesare poco.
import scritte from '../../dati/date.json';
import icone from '../../dati/icone.json';
import type { Lingua } from './lingua';
import { nome, via } from './lingua';
import { AREE, LUOGHI, persona, slug, type Argomento, type Disciplina, type Voce } from './mappa';
import { PERCORSI } from './percorso';

/** Dove porta una voce: '' da nessuna parte, 'Titolo' su Wikipedia nella lingua della pagina, ':Titolo' nell'altra, '/id' a un argomento della disciplina. */
export type Dove = string;
/** Un nome, o nome e destinazione quando non è la voce di Wikipedia con lo stesso titolo. */
export type DatoVoce = string | [string, Dove];
export interface DatoArgomento {
  n: string; id: string; w: Dove;
  /** Rami con i loro concetti. */
  c: [string, DatoVoce[]][];
  /** Persone: nome, indirizzo, anno di nascita. */
  p: [string, string, number | null][];
  /** Quando: inizio e fine. */
  t?: [number, number];
  /** Tappa del percorso e prerequisiti: indici degli argomenti, o nome, disciplina e indirizzo se stanno altrove. */
  s?: number; pr?: (number | [string, string, string])[];
}
export interface DatoDisciplina { n: string; id: string; a: string; aid: string; k: string; ic: string; w: Dove; persone: boolean; vere: boolean; tappe?: string[]; r: [string, string, DatoArgomento[]][] }
/** Quanti argomenti, concetti e persone, ognuno contato una volta sola anche se sta in più posti. */
export type Conti = [number, number, number];
export interface DatoInizio { c: Conti; a: [string, string, string, string, [string, string, string, [string, string, [string, string][]][]][], Conti][] }

export const icona = (n: string) => (icone.disegni as Record<string, string>)[(icone.di as Record<string, string>)[n] ?? n] ?? '';

const dove = (v: Voce, lingua: Lingua): Dove => (lingua === 'it' ? v.wit || (v.wen && `:${v.wen}`) : v.wen || (v.wit && `:${v.wit}`));

// Dove la storia ha date sue si usano quelle (dati/date.json); altrove si stima dagli anni in cui hanno lavorato le persone.
const date = scritte as unknown as Record<string, Record<string, [number, number] | null>>;
export const OGGI = new Date().getFullYear();
function quando(d: Disciplina, a: Argomento): [number, number] | undefined {
  if (date[d.id]) { const t = date[d.id][a.nome]; return t ? [t[0], Math.min(t[1], OGGI)] : undefined; }
  const anni = a.persone.map(persona).filter((p) => p.nascita !== undefined).map((p) => Math.min(p.nascita! + 35, p.morte ?? Infinity, OGGI)).sort((x, y) => x - y);
  return anni.length ? [anni[Math.floor(anni.length * 0.12)], anni[Math.floor((anni.length - 1) * 0.88)]] : undefined;
}

export function datiDisciplina(d: Disciplina, lingua: Lingua): DatoDisciplina {
  const area = AREE.find((a) => a.discipline.includes(d))!;
  const argomenti = d.rami.flatMap((r) => r.voci);
  const pagine = new Set(argomenti.map((a) => a.id));
  const percorso = PERCORSI.get(d.id);
  const n = (v: { nome: string; en: string }) => nome(v, lingua);
  return {
    n: n(d), id: d.id, a: n(area), aid: slug(area.nome), k: area.colore, ic: icona(d.nome), w: dove(d, lingua),
    persone: argomenti.some((a) => a.persone.length), vere: !!date[d.id], tappe: percorso?.tappe,
    r: d.rami.map((r) => [n(r), r.id, r.voci.map((a) => {
      const passo = percorso?.nodi.find((x) => !x.altra && x.luogo.argomento === a);
      return {
        n: n(a), id: a.id, w: dove(a, lingua),
        c: a.rami.map((s) => [n(s), s.voci.map((v) => {
          const w = v.id !== a.id && pagine.has(v.id) ? `/${v.id}` : dove(v, lingua);
          return w === n(v) ? w : [n(v), w];
        })]),
        p: a.persone.map(persona).map((p) => [n(p), p.id, p.nascita ?? null]),
        t: quando(d, a),
        ...(passo && {
          s: passo.tappa,
          pr: passo.prima.map((p) => (p.altra ? [n(p.luogo.argomento), n(p.luogo.disciplina), via(lingua, `/${p.luogo.disciplina.id}/percorso/#${p.luogo.argomento.id}`)] : argomenti.indexOf(p.luogo.argomento))),
        }),
      } as DatoArgomento;
    })]),
  };
}

const quale = (v: Voce) => v.wit || v.wen || v.id;
function conti(discipline: Disciplina[]): Conti {
  const V = discipline.flatMap((d) => d.rami.flatMap((r) => r.voci)), argomenti = new Set(V.map(quale));
  const concetti = new Set(V.flatMap((a) => a.rami.flatMap((r) => r.voci.map(quale))).filter((v) => !argomenti.has(v)));
  return [argomenti.size, concetti.size, new Set(V.flatMap((a) => a.persone)).size];
}
export const datiInizio = (lingua: Lingua): DatoInizio => ({ c: conti(AREE.flatMap((a) => a.discipline)), a: AREE.map((a) => [nome(a, lingua), slug(a.nome), a.colore, icona(a.nome),
  a.discipline.map((d) => [nome(d, lingua), d.id, icona(d.nome), d.rami.map((r) => [nome(r, lingua), r.id, r.voci.map((x) => [nome(x, lingua), x.id])])]), conti(a.discipline)]) });

// Le date scritte a mano devono stare al passo con la mappa.
for (const [id, voci] of Object.entries(date)) {
  const veri = new Set(LUOGHI.filter((l) => l.disciplina.id === id).map((l) => l.argomento.nome));
  const errori = [...[...veri].filter((x) => !(x in voci)).map((x) => `manca «${x}»`), ...Object.keys(voci).filter((x) => !veri.has(x)).map((x) => `«${x}» non è un argomento`), ...Object.entries(voci).filter(([, t]) => t && t[0] > t[1]).map(([x]) => `«${x}» finisce prima di cominciare`)];
  if (errori.length) throw new Error(`dati/date.json, ${id}: ${errori.join('; ')}`);
}
