// Dai dati scaricati ai nodi dell'albero.
import type { Conti, DatoArgomento, DatoDisciplina, DatoInizio, DatoVoce, Dove } from '../lib/dati';
import { TESTI } from '../lib/lingua';
import { slug } from '../lib/slug';

export interface Nodo {
  n: string; id: string; d: number; k: string;
  /** Il colore nel disegno di adesso: ogni ramo di quello che sta al centro ha il suo. */
  t?: string;
  su?: Nodo; f: Nodo[];
  ic?: string; href?: string; lingua?: string; grigio?: boolean;
  /** Solo per gli argomenti di una disciplina. */
  a?: DatoArgomento; i?: number;
  /** Solo per l'inizio e le aree. */
  c?: Conti;
  /** Quante foglie ha sotto di sé. */
  q: number;
}
export const LINGUA = document.documentElement.lang === 'en' ? 'en' : 'it';
export const via = (h: string) => (LINGUA === 'en' ? `/en${h}` : h);
export const GRIGIO = '#5a6072';
/** I colori dei rami, in modo che due vicini non si somiglino. */
const COLORI = ['#2463d6', '#d5385c', '#2f8a2b', '#b06a00', '#8649cc', '#0b8290', '#c94a10', '#bd3192', '#4b5f86', '#0a855a', '#4f4bc6', '#ad4a2c'];
export const colore = (i: number) => COLORI[i % COLORI.length];
export function tingi(centro: Nodo) {
  const g = (x: Nodo, t: string) => { x.t = x.grigio ? GRIGIO : t; x.f.forEach((f) => g(f, x.t!)); };
  centro.t = centro.k;
  centro.f.forEach((f, i) => g(f, f.d === 1 ? f.k : colore(i)));
}

export const nodo = (su: Nodo | undefined, n: string, id: string, altro: Partial<Nodo> = {}): Nodo => {
  const x: Nodo = { n, id, d: su ? su.d + 1 : 0, k: su?.k ?? '#171a24', su, f: [], q: 1, ...altro };
  su?.f.push(x);
  return x;
};
export const conta = (x: Nodo): number => (x.q = x.f.length ? x.f.reduce((s, f) => s + conta(f), 0) : 1);
export const antenati = (x?: Nodo) => { const p: Nodo[] = []; for (let n = x; n; n = n.su) p.unshift(n); return p; };

export function wiki(w: Dove) {
  if (!w || w[0] === '/') return undefined;
  const altra = w[0] === ':';
  const lingua = altra === (LINGUA === 'it') ? 'en' : 'it';
  return { href: `https://${lingua}.wikipedia.org/wiki/${encodeURIComponent(w.slice(altra ? 1 : 0).replace(/ /g, '_')).replace(/%2F/g, '/').replace(/%3A/g, ':')}`, lingua };
}
/** Nome e collegamento di un concetto. */
export function voce(v: DatoVoce, disciplina: string): { n: string; href?: string; lingua?: string } {
  const [n, w] = typeof v === 'string' ? [v, v] : v;
  return w[0] === '/' ? { n, href: via(`/${disciplina}${w}/`) } : { n, ...wiki(w) };
}

export function daDisciplina(D: DatoDisciplina, persone: string) {
  const R = nodo(undefined, D.n, '', { k: D.k, ic: D.ic });
  const argomenti: Nodo[] = [];
  for (const [n, id, voci] of D.r) {
    const ramo = nodo(R, n, id, { k: colore(R.f.length), href: via(`/${D.id}/#${id}`) });
    for (const a of voci) {
      const x = nodo(ramo, a.n, a.id, { a, i: argomenti.length, href: via(`/${D.id}/${a.id}/`) });
      argomenti.push(x);
      for (const [s, concetti] of a.c) {
        const y = nodo(x, s, `ramo-${slug(s)}`, { href: x.href });
        for (const c of concetti) { const v = voce(c, D.id); nodo(y, v.n, slug(v.n), { href: v.href, lingua: v.lingua }); }
      }
      if (a.p.length) {
        const y = nodo(x, persone, 'ramo-persone', { k: GRIGIO, grigio: true, href: x.href });
        for (const [p, pid] of a.p) nodo(y, p, pid, { grigio: true, href: via(`/persone/${pid}/`) });
      }
    }
  }
  conta(R);
  return { R, argomenti };
}

/** Quante cose ci sono sotto un nodo, ognuna contata una volta sola. */
export function quanti(x: Nodo): [keyof typeof TESTI.it.conta, number][] {
  if (x.c) return [...(x.d ? [] : [['aree', x.f.length]]) as [], ['materie', x.d ? x.f.length : x.f.reduce((s, a) => s + a.f.length, 0)], ['argomenti', x.c[0]], ['concetti', x.c[1]], ['persone', x.c[2]]];
  let livello = [x];
  while (livello[0].d < 2) livello = livello.flatMap((n) => n.f);
  const rami = livello.flatMap((n) => n.f), diversi = (g: boolean) => new Set(rami.filter((r) => !!r.grigio === g).flatMap((r) => r.f.map((v) => v.id))).size;
  return [...(x.d === 1 ? [] : [['rami', x.f.filter((r) => !r.grigio).length]]) as [], ...(x.d === 2 ? [] : [['argomenti', livello.length]]) as [], ['concetti', diversi(false)], ['persone', diversi(true)]];
}

export function daInizio(M: DatoInizio, titolo: string) {
  const R = nodo(undefined, titolo, '', { k: '', c: M.c });
  for (const [n, id, k, ic, discipline, c] of M.a) {
    const A = nodo(R, n, id, { k, ic, c, href: via(`/#${id}`) });
    for (const [d, did, dic, rami] of discipline) {
      const D = nodo(A, d, did, { ic: dic, href: via(`/${did}/`) });
      for (const [r, rid, voci] of rami) {
        const Q = nodo(D, r, rid, { href: via(`/${did}/#${rid}`) });
        for (const [v, vid] of voci) nodo(Q, v, vid, { href: via(`/${did}/${vid}/`) });
      }
    }
  }
  conta(R);
  return R;
}

/** Un elenco già pronto nella pagina: gruppi di collegamenti intorno a un titolo. */
export type DatoElenco = { n: string; k: string; g: { n: string; k?: string; href?: string; grigio?: boolean; f: [string, string][] }[] };
export function daElenco(E: DatoElenco) {
  const R = nodo(undefined, E.n, '', { k: E.k });
  E.g.forEach((g, i) => {
    const G = nodo(R, g.n, `g${i}`, { k: g.grigio ? GRIGIO : g.k ?? colore(i), grigio: g.grigio, href: g.href });
    for (const [n, href] of g.f) nodo(G, n, href, { grigio: g.grigio, href });
  });
  conta(R);
  return R;
}
