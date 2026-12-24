// I dati del grafo e quello che ogni indirizzo mette al centro: tutto, un'area, le idee comuni, una materia, un argomento, due materie, un'idea.
import type { DatoGrafo, DatoLegami } from '../lib/grafo';
import { slug } from '../lib/slug';
import { LINGUA, colore, via, wiki } from './nodi';

export type Centro =
  | { che: 'tutto' } | { che: 'comuni' } | { che: 'area'; a: number }
  | { che: 'materia'; m: number } | { che: 'argomento'; m: number; t: number } | { che: 'idea'; m: number; i: number }
  | { che: 'coppia'; m: number; n: number };
/** Un nome del disegno. `gruppo`: l'argomento o la materia da cui dipende. */
export interface Punto {
  k: string; n: string; tipo: 'centro' | 'pillola' | 'nome'; colore: string; corpo: number;
  /** Accanto al nome, più leggero: quante idee, o di che materia è. */
  nota?: string;
  href?: string; w?: { href: string; lingua: string };
  su?: number; gruppo?: number; peso: number;
}
export interface Filo { a: number; b: number; l: number; colore: string; /** Che cosa dice, passandoci sopra. */ dice?: string; href?: string; forza?: number }
export interface Scena { chiave: string; forma: 'rete' | 'stella' | 'coppia' | 'triangolo' | 'ponti'; punti: Punto[]; fili: Filo[]; acceso?: Set<number> }

/** Quante idee di due materie si leggono bene insieme. */
export const quante = (tel: boolean) => (tel ? 60 : 130);
export const COMUNI = { it: 'idee-comuni', en: 'shared-ideas' };
const chiedi = <T>(h: string): Promise<T> => fetch(h).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${h}: ${r.status}`))));
const elenco = new Intl.ListFormat(LINGUA, { type: 'conjunction' });

export type Grafo = Awaited<ReturnType<typeof leggi>>;
let pronto: Promise<Grafo> | undefined;
export const grafo = () => (pronto ??= leggi().catch((e) => { pronto = undefined; throw e; }));

async function leggi() {
  const D = await chiedi<DatoGrafo>(via('/grafo.json'));
  const L = new Map<number, DatoLegami>(), arrivo = new Map<number, Promise<unknown>>();
  const idM = (m: number) => slug(D.m[m][0]), h = (s: string) => via(`/#${s}`), kM = (m: number) => D.a[D.m[m][2]][2];
  const legami = D.m.map(() => [] as { m: number; n: number; f: number }[]);
  for (const [a, b, n, f] of D.c) { legami[a].push({ m: b, n, f }); legami[b].push({ m: a, n, f }); }

  /** I legami di una materia si scaricano quando servono. */
  const carica = (m: number) => { let p = arrivo.get(m); if (!p) { p = chiedi<DatoLegami>(via(`/${idM(m)}/legami.json`)).then((x) => L.set(m, x)); p.catch(() => arrivo.delete(m)); arrivo.set(m, p); } return p; };
  const trovaM = (s: string) => D.m.findIndex((x) => !!s && (slug(x[0]) === s || x[1] === s));
  /** Dall'indirizzo a quello che sta al centro. */
  async function centro(dopo: string): Promise<Centro> {
    if (dopo === COMUNI.it || dopo === COMUNI.en) return { che: 'comuni' };
    if (dopo[0] !== '/') { const a = D.a.findIndex(([n, o]) => !!dopo && (slug(n) === dopo || o === dopo)); return a < 0 ? { che: 'tutto' } : { che: 'area', a }; }
    const [, uno = '', arg = '', idea = ''] = dopo.split('/'), [m, n] = uno.split('+').map(trovaM);
    if (m < 0) return { che: 'tutto' };
    await carica(m);
    if (n >= 0 && n !== m) { if (poco(m, n)) await carica(n); return { che: 'coppia', m, n }; }
    const { t, i } = L.get(m)!, T = arg ? t.findIndex((x) => x[2] === m && (slug(x[0]) === arg || x[1] === arg)) : -1;
    if (T < 0) return { che: 'materia', m };
    const I = idea ? i.findIndex((x) => x[3].includes(T) && (slug(x[0]) === idea || x[1] === idea)) : -1;
    return I < 0 ? { che: 'argomento', m, t: T } : { che: 'idea', m, i: I };
  }
  /** Tra due materie senza idee in comune: quella che le lega meglio. */
  function ponte(a: number, b: number) {
    let r = 0, v = -1;
    for (const x of legami[a]) { const y = legami[b].find((z) => z.m === x.m), q = y ? Math.min(x.f, y.f) : -1; if (q > v) { v = q; r = x.m; } }
    return r;
  }
  /** Quando due materie hanno così poco in comune che conviene mostrare chi le unisce. */
  const poco = (a: number, b: number) => (legami[a].find((x) => x.m === b)?.n ?? 0) < 4;
  const materieDi = (l: DatoLegami, x: DatoLegami['i'][number]) => new Set(x[3].map((q) => l.t[q][2]));
  const traDue = (m: number, n: number) => { const l = L.get(m)!; return l.i.filter((x) => materieDi(l, x).has(n)); };
  const doveIdea = (m: number, x: DatoLegami['i'][number], altra = false) => { const l = L.get(m)!, q = l.t[x[3].find((y) => l.t[y][2] === m)!]; return altra ? `/${D.m[m][1]}/${q[1]}/${x[1] || slug(x[0])}` : `/${idM(m)}/${slug(q[0])}/${slug(x[0])}`; };
  const doveArg = (l: DatoLegami, t: number) => `/${idM(l.t[t][2])}/${slug(l.t[t][0])}`;
  const doveCoppia = (a: number, b: number) => `/${idM(a)}+${idM(b)}`;

  /** L'indirizzo di quello che sta al centro, anche nell'altra lingua. */
  function posto(c: Centro, altra = false): string {
    const M = (m: number) => (altra ? D.m[m][1] : idM(m));
    switch (c.che) {
      case 'tutto': return '';
      case 'comuni': return COMUNI[altra ? (LINGUA === 'it' ? 'en' : 'it') : LINGUA];
      case 'area': return altra ? D.a[c.a][1] : slug(D.a[c.a][0]);
      case 'materia': return `/${M(c.m)}`;
      case 'coppia': return `/${M(c.m)}+${M(c.n)}`;
      case 'argomento': { const t = L.get(c.m)!.t[c.t]; return `/${M(c.m)}/${altra ? t[1] : slug(t[0])}`; }
      case 'idea': return doveIdea(c.m, L.get(c.m)!.i[c.i], altra);
    }
  }
  const titolo = (c: Centro) => (c.che === 'area' ? D.a[c.a][0] : c.che === 'materia' ? D.m[c.m][0] : c.che === 'coppia' ? elenco.format([D.m[c.m][0], D.m[c.n][0]]) : c.che === 'argomento' ? L.get(c.m)!.t[c.t][0] : c.che === 'idea' ? L.get(c.m)!.i[c.i][0] : '');
  const voce = (c: Centro) => wiki(c.che === 'materia' ? D.m[c.m][3] : c.che === 'argomento' ? L.get(c.m)!.t[c.t][4] : c.che === 'idea' ? L.get(c.m)!.i[c.i][2] : '');

  // ——— I disegni ———
  const pillolaM = (m: number, corpo: number, altro: Partial<Punto> = {}): Punto => ({ k: `m${m}`, n: D.m[m][0], tipo: 'pillola', colore: kM(m), corpo, href: h(`/${idM(m)}`), w: wiki(D.m[m][3]), peso: D.m[m][5], ...altro });
  const inComune = (n: number) => ({ it: `${n} ${n === 1 ? 'idea' : 'idee'} in comune`, en: `${n} shared ${n === 1 ? 'idea' : 'ideas'}` })[LINGUA];
  const frase = (a: number, b: number, n: number, es: string[] = []) => `${elenco.format([D.m[a][0], D.m[b][0]])}: ${inComune(n)}${es.length ? `${LINGUA === 'it' ? ', come' : ', such as'} ${elenco.format(es)}` : ''}`;

  /** Quello che sta al centro, chi gli è legato, e attraverso quali idee. */
  function stella(centro: Punto, rami: { p: Punto; l: number; foglie: Punto[]; filo?: Partial<Filo> }[], chiave: string): Scena {
    const punti: Punto[] = [centro], fili: Filo[] = [];
    for (const { p, l, foglie, filo } of rami) {
      const i = punti.push({ ...p, su: 0 }) - 1; fili.push({ a: 0, b: i, l, colore: p.colore, ...filo });
      for (const f of foglie) fili.push({ a: i, b: punti.push({ ...f, su: i }) - 1, l: 1.2, colore: p.colore });
    }
    return { chiave, forma: 'stella', punti, fili };
  }
  function scena(c: Centro, tel: boolean): Scena {
    const P = tel ? 11.5 : 15, V = tel ? 10.5 : 13, chiave = `${c.che} ${posto(c)}`;
    const cuore = (n: string, k: string, col: string, w: string): Punto => ({ k, n, tipo: 'centro', colore: col, corpo: tel ? 15 : 19, w: wiki(w), peso: 1e9 });
    if (c.che === 'tutto' || c.che === 'area') {
      const punti = D.m.map((x, m) => pillolaM(m, (tel ? 7.6 : 11) + Math.sqrt(x[5]) * (tel ? 0.09 : 0.19)));
      const fili = D.c.filter((x) => x[4]).map(([a, b, n, f, es]): Filo => ({ a, b, l: Math.max(1, (n / 260) * (tel ? 6 : 11)), forza: f, colore: D.m[a][2] === D.m[b][2] ? kM(a) : '', dice: frase(a, b, n, es), href: h(doveCoppia(a, b)) }));
      return { chiave, forma: 'rete', punti, fili, acceso: c.che === 'area' ? new Set(D.m.flatMap((x, m) => (x[2] === c.a ? [m] : []))) : undefined };
    }
    if (c.che === 'comuni') {
      const punti: Punto[] = D.a.map(([n, , k], a) => ({ k: `a${a}`, n, tipo: 'pillola', colore: k, corpo: tel ? 10 : 16, href: h(slug(n)), peso: 1e6 })), fili: Filo[] = [];
      for (const [n, dove, , w, mm] of D.p.slice(0, tel ? 26 : 50)) {
        const q = new Map<number, number>(); mm.forEach((m) => q.set(D.m[m][2], (q.get(D.m[m][2]) ?? 0) + 1));
        const prima = [...q].sort((x, y) => y[1] - x[1])[0][0];
        const i = punti.push({ k: `i${n}`, n, tipo: 'nome', colore: D.a[prima][2], corpo: tel ? 7.5 + mm.length * 0.55 : 7 + mm.length * 1.25, nota: String(mm.length), href: h(`/${dove}`), w: wiki(w), peso: mm.length }) - 1;
        for (const a of q.keys()) fili.push({ a, b: i, l: 1.2, colore: D.a[a][2] });
      }
      return { chiave, forma: 'ponti', punti, fili };
    }
    const l = L.get(c.m)!;
    const idea = (m: number, x: DatoLegami['i'][number], col: string): Punto => ({ k: `i${x[0]}`, n: x[0], tipo: 'nome', colore: col, corpo: V, href: h(doveIdea(m, x)), w: wiki(x[2]), peso: 1 });
    if (c.che === 'materia') {
      const vicini = [...legami[c.m]].sort((a, b) => b.f - a.f).slice(0, tel ? 7 : 12), usate = new Set<string>();
      return stella(cuore(D.m[c.m][0], `m${c.m}`, kM(c.m), D.m[c.m][3]), vicini.map(({ m, n }, j) => {
        // Un'idea si scrive una volta sola, dove dice di più.
        const mie = traDue(c.m, m).filter((x) => !usate.has(x[0])).slice(0, tel ? 4 : 6); mie.forEach((x) => usate.add(x[0]));
        return { p: pillolaM(m, P, { nota: String(n), href: h(doveCoppia(c.m, m)), colore: colore(j) }), l: Math.max(2, (n / 260) * 15), foglie: mie.map((x) => idea(c.m, x, colore(j))), filo: { dice: frase(c.m, m, n), href: h(doveCoppia(c.m, m)) } };
      }), chiave);
    }
    if (c.che === 'argomento') {
      const altri = new Map<number, DatoLegami['i']>();
      for (const x of l.i) if (x[3].includes(c.t)) for (const q of x[3]) if (q !== c.t) altri.set(q, [...(altri.get(q) ?? []), x]);
      const t = l.t[c.t], usate = new Set<string>();
      return stella(cuore(t[0], `t${t[2]}/${t[0]}`, kM(c.m), t[4]), [...altri].sort((a, b) => b[1].length - a[1].length || +(l.t[b[0]][2] !== c.m) - +(l.t[a[0]][2] !== c.m)).slice(0, tel ? 7 : 12).map(([q, x], j) => {
        const mie = x.filter((y) => y[0] !== t[0] && y[0] !== l.t[q][0] && !usate.has(y[0])).slice(0, tel ? 4 : 6); mie.forEach((y) => usate.add(y[0]));
        return { p: argomento(l, q, P, colore(j), l.t[q][2] !== c.m), l: Math.min(14, 1.5 + x.length * 1.2), foglie: mie.map((y) => idea(c.m, y, colore(j))) };
      }), chiave);
    }
    if (c.che === 'idea') {
      const x = l.i[c.i], per = new Map<number, number[]>();
      for (const q of x[3]) per.set(l.t[q][2], [...(per.get(l.t[q][2]) ?? []), q]);
      return stella(cuore(x[0], `i${x[0]}`, kM(c.m), x[2]), [...per].map(([m, Q]) => ({ p: pillolaM(m, P), l: 1 + Q.length * 2, foglie: Q.map((q) => ({ ...argomento(l, q, V, kM(m), false), tipo: 'nome' as const })) })), chiave);
    }
    // Due materie: in mezzo tutto quello che hanno in comune, tema per tema. Se è poco, anche la materia che le lega meglio.
    const { m, n } = c, mie = traDue(m, n), grande = tel ? 14 : 18, punti: Punto[] = [m, n].map((q) => ({ ...pillolaM(q, grande), peso: 1e9 })), fili: Filo[] = [];
    if (poco(m, n)) {
      const q = ponte(m, n);
      punti.push({ ...pillolaM(q, grande * 0.9), peso: 1e8 });
      const usate = new Set(mie.map((x) => x[0]));
      ([[0, 1, mie], [0, 2, traDue(m, q)], [1, 2, traDue(n, q)]] as [number, number, DatoLegami['i']][]).forEach(([a, b, X], g) => X.filter((x) => !g || !usate.has(x[0])).slice(0, tel ? 7 : 12).forEach((x) => {
        usate.add(x[0]);
        const col = g === 2 ? kM(n) : g ? kM(m) : kM(q), i = punti.push({ ...idea(g === 2 ? n : m, x, col), gruppo: g }) - 1;
        fili.push({ a, b: i, l: 1.4, colore: col }, { a: b, b: i, l: 1.4, colore: col });
      }));
      return { chiave, forma: 'triangolo', punti, fili };
    }
    const temi = new Map<number, DatoLegami['i']>();
    for (const x of mie) { const r = l.t[x[3].find((q) => l.t[q][2] === m)!][3]; temi.set(r, [...(temi.get(r) ?? []), x]); }
    [...temi].sort((a, b) => b[1].length - a[1].length).forEach(([r, X], j) => {
      const col = colore(j), t = punti.push({ k: `r${m}/${r}`, n: l.r[r], tipo: 'pillola', colore: col, corpo: P, nota: String(X.length), href: h(`/${idM(m)}`), peso: 1e6, su: -1 }) - 1, lt = Math.min(tel ? 8 : 12, 1.5 + X.length * 0.28);
      fili.push({ a: 0, b: t, l: lt, colore: col }, { a: t, b: 1, l: lt, colore: col });
      // Le idee sono già in ordine: prima le più note. Di ogni tema se ne vede una parte in proporzione.
      for (const x of mie.length > quante(tel) ? X.slice(0, Math.max(3, Math.round((X.length / mie.length) * quante(tel)))) : X) fili.push({ a: t, b: punti.push({ ...idea(m, x, col), corpo: V - (X.length > 25 || tel ? 0.5 : 0), su: t }) - 1, l: 1, colore: col });
    });
    return { chiave, forma: 'coppia', punti, fili };
  }
  const argomento = (l: DatoLegami, q: number, corpo: number, col: string, conMateria: boolean): Punto => ({ k: `t${l.t[q][2]}/${l.t[q][0]}`, n: l.t[q][0], tipo: 'pillola', colore: col, corpo, nota: conMateria ? D.m[l.t[q][2]][0] : undefined, href: h(doveArg(l, q)), w: wiki(l.t[q][4]), peso: 100 });

  return { D, L, legami, carica, centro, posto, titolo, voce, scena, traDue, ponte, poco, idM, href: (c: Centro) => h(posto(c)), hrefCoppia: (a: number, b: number) => h(doveCoppia(a, b)) };
}
