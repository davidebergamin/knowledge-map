// Dove va ogni argomento in «Dalle basi all'avanzato»: la materia al centro, intorno le basi, poi l'intermedio, fuori l'avanzato.
// Ogni argomento è aperto per intero e cresce da quello che gli serve. Solo conti, niente pagina.
import type { Nodo } from './nodi';
import { intorno, officina, passa, sposta, tocca, type Corpi, type Fiore, type R4 } from './posa';

export interface Fermata { x: Nodo; X: number; Y: number; fiore: Fiore; box: R4; /** Da che parte escono i rami di chi viene dopo. */ esce: number }
export interface Legame { da?: Nodo; a: Nodo; p: number[][] }
export interface Zona { s: number; confine: number[]; titolo: R4 }
export interface Cammino { fermate: Fermata[]; legami: Legame[]; zone: Zona[]; soli: Nodo[]; raggio: number; righe: string[]; forma: number; x0: number; y0: number; w: number; h: number }

const GIRO = Math.PI * 2, VERSI = 20, SPICCHI = 90;
/** Quanto è lontano dal centro un punto, contando che lo schermo è più largo che alto. */
const quota = (x: number, y: number, f: number) => Math.hypot(x / f, y * f);
/** Il confine di una zona: per ogni direzione, fin dove arriva quello che contiene. */
const spicchio = (x: number, y: number, f: number) => ((Math.round((Math.atan2(y * f, x / f) / GIRO) * SPICCHI) % SPICCHI) + SPICCHI) % SPICCHI;
const lungo = (q: R4, passo: number) => { const P: number[][] = [], n = Math.ceil(q[2] / passo), m = Math.ceil(q[3] / passo); for (let i = 0; i <= n; i++) P.push([q[0] + (q[2] * i) / n, q[1]], [q[0] + (q[2] * i) / n, q[1] + q[3]]); for (let i = 1; i < m; i++) P.push([q[0], q[1] + (q[3] * i) / m], [q[0] + q[2], q[1] + (q[3] * i) / m]); return P; };
/** Un confine morbido che non taglia mai niente. */
function liscia(c: number[]) {
  const n = c.length, a = c.map((_, i) => Math.max(...Array.from({ length: 13 }, (_, j) => c[(i + j - 6 + n) % n] * (1 - Math.abs(j - 6) * 0.02))));
  return a.map((_, i) => { let s = 0, t = 0; for (let j = -6; j <= 6; j++) { const w = 7 - Math.abs(j); s += a[(i + j + n) % n] * w; t += w; } return Math.max(s / t, c[i]); });
}
export const contorno = (c: number[], f: number) => c.map((r, i) => [Math.cos((i / c.length) * GIRO) * r * f, (Math.sin((i / c.length) * GIRO) * r) / f]);
const curva = (p: number[][], n = 12) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [0, 1].map((o) => u * u * u * p[0][o] + 3 * u * u * t * p[1][o] + 3 * u * t * t * p[2][o] + t * t * t * p[3][o]);
});
/** Quanto è lontano dal nome il bordo di `box`, andando verso `a`. */
const uscita = (b: R4, a: number, m: number) => { const c = Math.cos(a), s = Math.sin(a); return Math.min(c > 1e-6 ? (b[0] + b[2]) / c : c < -1e-6 ? b[0] / c : Infinity, s > 1e-6 ? (b[1] + b[3]) / s : s < -1e-6 ? b[1] / s : Infinity) + m; };
const incrocia = (a: number[], b: number[], c: number[], d: number[]) => {
  const o = (p: number[], q: number[], r: number[]) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
};

export function cammino(R: Nodo, V: Nodo[], prima: Nodo[][], dopo: Nodo[][], livelli: number, c: Corpi, schermo: number, nomi: number[]): Cammino {
  const f = Math.sqrt(schermo), { fiore, nome, raggio, righe } = officina(R, c, schermo), aria = c.v * 2.6, fatti = new Map<string, Fiore>();
  const largo = (v: number) => ((Math.round((v / GIRO) * VERSI) % VERSI) + VERSI) % VERSI;
  const apri = (x: Nodo, v: number, esce: boolean): Fiore => {
    const k = `${x.i} ${v} ${esce}`, a = (v / VERSI) * GIRO;
    let q = fatti.get(k);
    if (!q) { try { q = fiore(nome(x, 2), a, 0, esce ? a + Math.PI : undefined); } catch { q = fiore(nome(x, 2), a); } fatti.set(k, q); }
    return q;
  };
  const catena = new Map<Nodo, number>(), lunga = (x: Nodo): number => catena.get(x) ?? (catena.set(x, 0), catena.set(x, 1 + Math.max(0, ...dopo[x.i!].map(lunga))), catena.get(x)!);
  const messi = new Map<Nodo, Fermata>(), legami: Legame[] = [], tratti: { da?: Nodo; p: number[][] }[] = [], zone: Zona[] = [], soli: Nodo[] = [], riserve = new Map<Nodo, number[][]>();
  const cuore: R4 = [-raggio, -raggio, raggio * 2, raggio * 2];
  let dentro = Array<number>(SPICCHI).fill(0).map((_, i) => { const a = (i / SPICCHI) * GIRO, x = Math.cos(a) * f, y = Math.sin(a) / f; return (raggio + aria) / Math.hypot(x, y); });
  const passoOrlo = c.v * 3;

  for (let s = 0; s < livelli; s++) {
    let resta = V.filter((x) => x.a!.s === s);
    if (!resta.length) continue;
    // Il nome del livello sta in cima alla sua zona, e nessuno ci va sopra.
    const ht = c.d1 * 1.5, wt = nomi[s] * c.d1 + c.d1, cima = Math.max(...lungo([-wt / 2, 0, wt, 1], passoOrlo).map(([x]) => { let y = 0; while (quota(x, y, f) < dentro[spicchio(x, y - 1, f)]) y -= 6; return -y; })), titolo: R4 = [-wt / 2, -cima - ht - (s ? aria * 0.6 : 0), wt, ht];
    let fuori = 0;
    const orli = [...dentro], allarga = (q: R4) => { for (const [x, y] of lungo(q, passoOrlo)) { const i = spicchio(x, y, f); orli[i] = Math.max(orli[i], quota(x, y, f)); } };
    allarga([titolo[0] - aria, titolo[1] - aria * 0.6, wt + aria * 2, ht]);
    while (resta.length) {
      // Prima chi ha già tutto quello che gli serve, e tra questi chi apre la strada a più cose.
      const x = resta.filter((y) => prima[y.i!].every((p) => p.a!.s !== s || messi.has(p))).sort((a, b) => lunga(b) - lunga(a) || a.i! - b.i!)[0] ?? resta[0];
      resta = resta.filter((y) => y !== x);
      const ha = dopo[x.i!].length > 0, genitori: (Nodo | undefined)[] = prima[x.i!].length ? [...prima[x.i!]].reverse() : s ? [] : [undefined];
      type Scelta = { voto: number; X: number; Y: number; F: Fiore; v: number; legame?: { da?: Nodo; p: number[][]; punti: number[][] } };
      let meglio: Scelta | undefined;
      const libero = (F: Fiore, X: number, Y: number) => {
        const box = sposta(F.box, X, Y);
        // Tutto dentro la zona: oltre il livello di prima.
        for (const [a, b] of lungo(box, passoOrlo * 2)) if (quota(a, b, f) < dentro[spicchio(a, b, f)] + aria * 0.5) return false;
        if (tocca(box, cuore, aria) || tocca(box, titolo, aria * 0.6)) return false;
        const R_ = F.rett.map((q) => sposta(q, X, Y));
        for (const m of messi.values()) if (tocca(box, m.box, aria)) for (const w of m.fiore.rett) { const z = sposta(w, m.X, m.Y); if (tocca(box, z, aria) && R_.some((q) => tocca(q, z, aria))) return false; }
        for (const l of tratti) for (let i = 1; i < l.p.length; i++) if (passa(l.p[i - 1][0], l.p[i - 1][1], l.p[i][0], l.p[i][1], box, aria * 0.4) && R_.some((q) => passa(l.p[i - 1][0], l.p[i - 1][1], l.p[i][0], l.p[i][1], q, aria * 0.4))) return false;
        for (const [[a, b], [d, e]] of riserve.values()) if (R_.some((q) => passa(a, b, d, e, q, aria * 0.4))) return false;
        return true;
      };
      /** La strada da chi viene prima: esce dal suo varco, gira nello spazio libero, entra dal varco del nuovo. */
      const strada = (g: Nodo | undefined, F: Fiore, X: number, Y: number, v: number, dritta: boolean) => {
        const m = g && messi.get(g), entra = (v / VERSI) * GIRO, e = m ? m.esce : Math.atan2(Y, X), S = m ? [m.X, m.Y] : [0, 0];
        const L = m ? uscita(m.fiore.box, e, aria * 0.5) : raggio, P = [S[0] + Math.cos(e) * L, S[1] + Math.sin(e) * L];
        const l = uscita(F.box, entra, aria * 0.5), Q = [X + Math.cos(entra) * l, Y + Math.sin(entra) * l], dx = Q[0] - P[0], dy = Q[1] - P[1], dl = Math.hypot(dx, dy) || 1, d = dl * 0.42, va = (Math.cos(e) * dx + Math.sin(e) * dy) / dl, viene = -(Math.cos(entra) * dx + Math.sin(entra) * dy) / dl;
        // Niente giri all'indietro: un ramo va avanti.
        if (dritta && Math.min(va, viene) < 0.35) return;
        const p = [S, P, [P[0] + Math.cos(e) * d, P[1] + Math.sin(e) * d], [Q[0] + Math.cos(entra) * d, Q[1] + Math.sin(entra) * d], Q, [X, Y]], punti = [S, ...curva([p[1], p[2], p[3], p[4]]), [X, Y]];
        for (let i = 1; i < punti.length; i++) {
          const [a, b] = [punti[i - 1], punti[i]], cx = Math.min(a[0], b[0]), cy = Math.min(a[1], b[1]), T: R4 = [cx, cy, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])], urta = (F_: Fiore, dx: number, dy: number, salta: boolean) => tocca(T, sposta(F_.box, dx, dy), 8) && F_.rett.some((q, j) => !(salta && !j) && passa(a[0], a[1], b[0], b[1], sposta(q, dx, dy), c.v * 0.6));
          if (passa(a[0], a[1], b[0], b[1], titolo, 6) || zone.some((z) => passa(a[0], a[1], b[0], b[1], z.titolo, 6)) || (m && passa(a[0], a[1], b[0], b[1], cuore, 0))) return;
          if (urta(F, X, Y, i === punti.length - 1)) return;
          for (const o of messi.values()) if (urta(o.fiore, o.X, o.Y, o === m && i === 1)) return;
          for (const t of tratti) if (t.da !== g || !g) for (let j = 1; j < t.p.length; j++) if (incrocia(a, b, t.p[j - 1], t.p[j])) return;
        }
        return { da: g, p, punti };
      };
      const N = 56, passo = c.v * 4;
      for (const prova of [0, 1, 2]) {
        if (meglio) break;
        const senza = prova === 2;
        for (let i = 0; i < N; i++) {
          const a = (i / N) * GIRO, ca = Math.cos(a), sa = Math.sin(a), q1 = quota(ca, sa, f), base = dentro[spicchio(ca, sa, f)];
          for (let r = base, volte = 0, buone = 0; volte < 70 && buone < 3; volte++, r += passo) {
            const X = (ca * r) / q1, Y = (sa * r) / q1;
            if (meglio && r > meglio.voto) break;
            let qui = false;
            for (const g of senza || !genitori.length ? [null] : genitori) {
              const m = g && messi.get(g), P = m ? [m.X + Math.cos(m.esce) * uscita(m.fiore.box, m.esce, aria), m.Y + Math.sin(m.esce) * uscita(m.fiore.box, m.esce, aria)] : [0, 0];
              const v = largo(Math.atan2(P[1] - Y, P[0] - X)), F = apri(x, v, ha), b = sposta(F.box, X, Y);
              const orlo = Math.max(quota(b[0], b[1], f), quota(b[0] + b[2], b[1], f), quota(b[0], b[1] + b[3], f), quota(b[0] + b[2], b[1] + b[3], f)), vicino = m ? Math.hypot(X - P[0], Y - P[1]) : 0;
              const voto = Math.max(orlo, fuori) * 0.6 + orlo * 0.4 + vicino * 0.45;
              if (meglio && voto >= meglio.voto) continue;
              if (!libero(F, X, Y)) continue;
              const l = senza || g === null ? undefined : strada(g, F, X, Y, v, !prova);
              if (!senza && g !== null && !l) continue;
              meglio = { voto, X, Y, F, v, legame: l }; qui = true;
            }
            if (qui) buone++;
          }
        }
      }
      if (!meglio) throw new Error(`Senza posto: ${x.n}`);
      const { X, Y, F, v, legame } = meglio, box = sposta(F.box, X, Y);
      messi.set(x, { x, X, Y, fiore: F, box, esce: (v / VERSI) * GIRO + Math.PI });
      if (legame) { legami.push({ da: legame.da, a: x, p: legame.p }); tratti.push({ da: legame.da, p: legame.punti }); } else if (prima[x.i!].length) soli.push(x);
      allarga([box[0] - aria, box[1] - aria, box[2] + aria * 2, box[3] + aria * 2]);
      if (ha) { const e = messi.get(x)!.esce, l0 = uscita(F.box, e, 0), l1 = l0 + aria * 4; riserve.set(x, [[X + Math.cos(e) * l0, Y + Math.sin(e) * l0], [X + Math.cos(e) * l1, Y + Math.sin(e) * l1]]); }
      for (const g of prima[x.i!]) if (dopo[g.i!].every((y) => messi.has(y))) riserve.delete(g);
      for (const [a, b] of [[box[0], box[1]], [box[0] + box[2], box[1]], [box[0], box[1] + box[3]], [box[0] + box[2], box[1] + box[3]]]) fuori = Math.max(fuori, quota(a, b, f));
    }
    dentro = liscia(orli);
    zone.push({ s, confine: dentro, titolo });
  }
  const [x0, y0, w, h] = intorno(contorno(dentro, f).map(([x, y]): R4 => [x, y, 0, 0])), o = c.v;
  return { fermate: [...messi.values()], legami, zone, soli, raggio, righe, forma: f, x0: x0 - o, y0: y0 - o, w: w + 2 * o, h: h + 2 * o };
}
