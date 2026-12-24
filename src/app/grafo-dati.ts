// I dati del grafo, pronti da disegnare: punti, fili, vicini. L'ordine dei punti è sempre aree, materie, argomenti, concetti di più argomenti, concetti di uno solo.
import type { DatoGrafo } from '../lib/grafo';
import type { DatoVoce } from '../lib/dati';
import { slug } from '../lib/slug';
import { fiore } from './fiori';
import { colore, via, wiki } from './nodi';

export interface Grafo {
  D: DatoGrafo; N: number;
  /** Dove cominciano materie, argomenti e concetti. */
  M: number; T: number; C: number;
  /** x y e x y z di ogni punto, nella stessa misura. */
  p2: Float32Array; p3: Float32Array;
  /** Per ogni filo, i due punti: prima quelli che dicono cosa contiene cosa, da `fuori` in poi quelli tra argomenti. */
  fili: Uint32Array; fuori: number;
  /** I vicini del punto `i` stanno in `chi` da `da[i]` a `da[i + 1]`. */
  da: Uint32Array; chi: Uint32Array;
  materia(i: number): number; area(i: number): number;
  /** L'argomento di un concetto (il primo, se sono di più) e in che suo ramo sta. */
  su: Uint32Array; ramo: Uint8Array;
  nome(i: number): string;
  /** I nomi dei concetti arrivano dopo. */
  nomi: Promise<void>;
  href(i: number): { href: string; lingua?: string } | undefined;
  voce(i: number): { href: string; lingua: string } | undefined;
  /** Tutto quello che sta dentro a un'area, a una materia o a un argomento. */
  dentro(i: number): Set<number>;
  trova(materia: string, argomento: string): number | undefined;
}

let pronto: Promise<Grafo> | undefined;
export const grafo = () => (pronto ??= leggi().catch((e) => { pronto = undefined; throw e; }));

const chiedi = (h: string) => fetch(h).then((r) => (r.ok ? r : Promise.reject(new Error(`${h}: ${r.status}`))));
async function leggi(): Promise<Grafo> {
  const [D, posti] = await Promise.all([chiedi(via('/grafo.json')).then((r) => r.json() as Promise<DatoGrafo>), chiedi('/grafo.bin').then((r) => r.arrayBuffer())]);
  const M = D.a.length, T = M + D.m.length, C = T + D.t.length, S = C + D.s.length, N = S + D.t.reduce((s, t) => s + t[4].reduce((x, y) => x + y, 0), 0);
  if (posti.byteLength !== 8 + S * 10) throw new Error('grafo.bin è di un altro grafo');
  const misure = new Float32Array(posti, 0, 2), numeri = new Int16Array(posti, 8);
  const p2 = new Float32Array(N * 2), p3 = new Float32Array(N * 3), su = new Uint32Array(N), ramo = new Uint8Array(N);
  // Su uno schermo alto e stretto il grafo piatto si gira, così lo riempie.
  const alto = innerHeight > innerWidth;
  for (let i = 0; i < S; i++) { const a = numeri[i * 2] * misure[0], b = numeri[i * 2 + 1] * misure[0]; p2[i * 2] = alto ? -b : a; p2[i * 2 + 1] = alto ? a : b; }
  for (let i = 0; i < S * 3; i++) p3[i] = numeri[S * 2 + i] * misure[1];
  const fili: number[] = [];
  D.m.forEach((m, i) => fili.push(m[2], M + i));
  D.t.forEach((t, i) => fili.push(M + t[2], T + i));
  D.s.forEach((s, i) => { su[C + i] = T + (s[0] >> 4); ramo[C + i] = s[0] & 15; for (const x of s) fili.push(T + (x >> 4), C + i); });
  let i = S;
  D.t.forEach((t, k) => {
    const n = t[4].reduce((x, y) => x + y, 0), f2 = fiore(n, 2), f3 = fiore(n, 3);
    let j = 0;
    t[4].forEach((quanti, r) => {
      for (let q = 0; q < quanti; q++, i++, j++) {
        su[i] = T + k; ramo[i] = r; fili.push(T + k, i);
        for (let e = 0; e < 2; e++) p2[i * 2 + e] = p2[(T + k) * 2 + e] + f2[j][e];
        for (let e = 0; e < 3; e++) p3[i * 3 + e] = p3[(T + k) * 3 + e] + f3[j][e];
      }
    });
  });
  const fuori = fili.length / 2;
  for (const x of D.e) fili.push(T + x);
  const da = new Uint32Array(N + 1), chi = new Uint32Array(fili.length);
  for (const x of fili) da[x + 1]++;
  for (let k = 0; k < N; k++) da[k + 1] += da[k];
  const qui = da.slice();
  for (let k = 0; k < fili.length; k += 2) { chi[qui[fili[k]]++] = fili[k + 1]; chi[qui[fili[k + 1]]++] = fili[k]; }

  let V: DatoVoce[] = [];
  const nomi = chiedi(via('/grafo-voci.json')).then((r) => r.json()).then((v) => { V = v; });
  nomi.catch(() => {});
  const materia = (k: number): number => (k >= C ? materia(su[k]) : k >= T ? M + D.t[k - T][2] : k);
  const area = (k: number) => (k < M ? k : D.m[materia(k) - M][2]);
  const nome = (k: number): string => { if (k < M) return D.a[k][0]; if (k < T) return D.m[k - M][0]; if (k < C) return D.t[k - T][0]; const v = V[k - C]; return v === undefined ? '' : typeof v === 'string' ? v : v[0]; };
  const voce = (k: number) => {
    if (k < M) return undefined;
    const v = V[k - C], w = k < T ? D.m[k - M][3] : k < C ? D.t[k - T][5] ?? nome(k) : typeof v === 'string' ? v : v?.[1];
    return w ? wiki(w) : undefined;
  };
  return {
    D, N, M, T, C, p2, p3, fili: Uint32Array.from(fili), fuori, da, chi, su, ramo, materia, area, nome, nomi, voce,
    href: (k) => (k < M ? { href: via(`/#${slug(nome(k))}`) } : k < T ? { href: via(`/${slug(nome(k))}/`) } : k < C ? { href: via(`/${slug(nome(materia(k)))}/${slug(nome(k))}/`) } : voce(k)),
    dentro(k) {
      const s = new Set([k]);
      // Si scende soltanto: da un'area alle materie, agli argomenti, ai concetti.
      for (const x of s) if (x < C) for (let j = da[x]; j < da[x + 1]; j++) { const y = chi[j]; if (y > x && (x < T ? y < (x < M ? T : C) : y >= C)) s.add(y); }
      return s;
    },
    trova(m, a) {
      const j = D.m.findIndex((x) => slug(x[0]) === m || x[1] === m);
      if (j < 0) return undefined;
      const k = a ? D.t.findIndex((x) => x[2] === j && (slug(x[0]) === a || x[1] === a)) : -1;
      return k < 0 ? M + j : T + k;
    },
  };
}
/** Il colore di un punto quando al centro c'è `X`: ogni ramo di quello che sta al centro ha il suo. */
export function tinta(G: Grafo, i: number, X: number | undefined): string {
  if (X !== undefined && X < G.M && G.area(i) === X && i >= G.M) return colore(G.D.m.slice(0, G.materia(i) - G.M).filter((m) => m[2] === X).length);
  if (X !== undefined && X >= G.M && i >= G.T && G.materia(i) === G.materia(X)) {
    if (X >= G.T && i >= G.C && G.su[i] === X) return colore(G.ramo[i]);
    return colore(G.D.t[(i >= G.C ? G.su[i] : i) - G.T][3]);
  }
  return G.D.a[G.area(i)][2];
}
