// Dai dati scaricati ai nodi dell'albero.
import type { DatoArgomento, DatoDisciplina, DatoInizio, DatoVoce, Dove } from '../lib/dati';
import { slug } from '../lib/slug';

export interface Nodo {
  n: string; id: string; d: number; k: string; su?: Nodo; f: Nodo[];
  ic?: string; href?: string; lingua?: string; grigio?: boolean;
  /** Solo per gli argomenti di una disciplina. */
  a?: DatoArgomento; i?: number;
  /** Posto nel disegno: foglie sotto di sé, lato, estremi e centro. */
  q: number; lato: 0 | 1; y0: number; y1: number; y: number;
  /** Nome su due righe; colonna e altezza quando i nomi si alternano; larghezze delle colonne sotto un ramo. */
  due?: string[]; col?: number; alt?: number; c2?: number[]; c3?: number[];
}
export const LINGUA = document.documentElement.lang === 'en' ? 'en' : 'it';
export const via = (h: string) => (LINGUA === 'en' ? `/en${h}` : h);
export const GRIGIO = '#5a6072';

export const nodo = (su: Nodo | undefined, n: string, id: string, altro: Partial<Nodo> = {}): Nodo => {
  const x: Nodo = { n, id, d: su ? su.d + 1 : 0, k: su?.k ?? '#171a24', su, f: [], q: 1, lato: 0, y0: 0, y1: 0, y: 0, ...altro };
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
    const ramo = nodo(R, n, id, { href: via(`/${D.id}/#${id}`) });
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

export function daInizio(M: DatoInizio, titolo: string) {
  const R = nodo(undefined, titolo, '');
  for (const [n, id, k, ic, discipline] of M) {
    const A = nodo(R, n, id, { k, ic, href: via(`/#${id}`) });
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
    const G = nodo(R, g.n, `g${i}`, { k: g.grigio ? GRIGIO : g.k ?? E.k, grigio: g.grigio, href: g.href });
    for (const [n, href] of g.f) nodo(G, n, href, { grigio: g.grigio, href });
  });
  conta(R);
  return R;
}
