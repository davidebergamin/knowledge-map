// Le altre visualizzazioni di «Cosa contiene»: fibre, atlante e metropolitana. Dove va ogni cosa: solo conti, niente pagina.
import disposte from '../../data/metro.json';
import { misura, tra } from './misure';
import type { Nodo } from './nodi';

export const FORME = ['fibre', 'atlante', 'metro'] as const;
export type Forma = (typeof FORME)[number];
export type P2 = [number, number];
export type R4 = [x: number, y: number, w: number, h: number];

const TAU = Math.PI * 2;
export const larga = (s: string) => misura(s, 1, 700);
export const largo = (r: string[]) => Math.max(...r.map(larga));
/** Un nome su più righe, le più pari possibile. */
export function righe(s: string, n: number): string[] {
  const p = s.split(' ');
  if (n < 2 || p.length < 2) return [s];
  let m = [s], best = larga(s);
  for (let i = 1; i < p.length; i++) { const r = [p.slice(0, i).join(' '), ...righe(p.slice(i).join(' '), n - 1)], l = largo(r); if (l < best - 0.3) { best = l; m = r; } }
  return m;
}
export const scatola = (P: P2[], m = 0): R4 => {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const [x, y] of P) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
  return [a - m, b - m, c - a + 2 * m, d - b + 2 * m];
};
const caso = (seme: number) => () => (seme = (seme * 16807) % 2147483647) / 2147483647;
const toccano = (a: R4, b: R4) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

// ——— L'albero in piano ———
/** Un gruppo di foglie, dalla `a` alla `b` esclusa. `su`: il gruppo che lo contiene. */
export interface Gruppo { x: Nodo; i: number; a: number; b: number; su: number }
/** I livelli del disegno sono quattro: rami, argomenti, rami minori e concetti. Se quello che sta al centro ne ha meno (`livelli`), i rami minori non hanno nome;
 *  con due soli, quelli che contano come argomenti sono già i concetti. */
export interface Piano { X: Nodo; livelli: number; rami: Gruppo[]; arg: Gruppo[]; sub: Gruppo[]; foglie: Nodo[]; /** Per ogni foglia: ramo, argomento, ramo minore. */ di: [number, number, number][] }
export function piano(X: Nodo): Piano {
  let livelli = 0;
  for (let n = X; n.f.length; n = n.f[0]) livelli++;
  const p: Piano = { X, livelli, rami: [], arg: [], sub: [], foglie: [], di: [] };
  for (const r of X.f) {
    const R: Gruppo = { x: r, i: p.rami.length, a: p.foglie.length, b: 0, su: 0 }; p.rami.push(R);
    for (const a of r.f) {
      const A: Gruppo = { x: a, i: p.arg.length, a: p.foglie.length, b: 0, su: R.i }; p.arg.push(A);
      for (const s of livelli > 3 ? a.f : [{ ...a, n: '', f: livelli > 2 ? a.f : [a] }]) {
        const S: Gruppo = { x: s, i: p.sub.length, a: p.foglie.length, b: 0, su: A.i }; p.sub.push(S);
        for (const f of s.f) { p.foglie.push(f); p.di.push([R.i, A.i, S.i]); }
        S.b = p.foglie.length;
      }
      A.b = p.foglie.length;
    }
    R.b = p.foglie.length;
  }
  return p;
}
const figli = (G: Gruppo[], su: number) => G.filter((g) => g.su === su);

// ——— Fibre: ogni concetto è un filo che parte dal centro ———
export interface Fibre {
  forma: 'fibre'; box: R4; sx: number; r0: number; R0: number; giro: number;
  th: number[]; /** Curve: x0 y0, poi terne di punti. */ fili: number[][]; punte: P2[]; ang: number[];
  arg: { punta: number; ang: number; q: P2; corpo: number; righe: string[]; lungo: number }[];
  sub: { q: P2; ang: number }[]; rami: { q: P2; corpo: number; righe: string[] }[];
}
function fibre(p: Piano, forma: number): Fibre {
  const { foglie, di, arg, rami, sub, livelli } = p, passo = 19, SX = tra(Math.sqrt(forma), 0.8, 1.28);
  const pos: number[] = []; let u = 0;
  // Un po' di vuoto tra un gruppo e l'altro, in unità di filo.
  di.forEach((d, i) => { const q = di[i - 1]; if (q) u += 1 + (q[2] !== d[2] ? 0.7 : 0) + (q[1] !== d[1] ? 3 : 0) + (q[0] !== d[0] ? 16 : 0); pos.push(u); });
  u += 17;
  const giro = TAU / u, R0 = Math.max(livelli > 3 ? 3300 : 1000, ((u * passo) / TAU) * 0.82), Q = R0 / 5450, r0 = 430 * Q, th = pos.map((v) => v * giro - Math.PI / 2 - 0.55);
  const med = (o: Gruppo) => (th[o.a] + th[o.b - 1]) / 2, pt = (r: number, t: number): P2 => [Math.cos(t) * r * SX, Math.sin(t) * r], gira = (t: number) => Math.atan2(Math.sin(t), Math.cos(t) * SX);
  const maxA = Math.max(...arg.map((a) => a.b - a.a)), punta = arg.map((a) => R0 * (0.8 + 0.42 * Math.sqrt((a.b - a.a) / maxA)));
  // I fili partono già divisi per ramo, stretti in un fascio.
  const fitto = tra(1500 / foglie.length, 1, 24), stretti = (o: Gruppo, r: number, t: number, i: number) => med(o) + ((i - (o.a + o.b - 1) / 2) * Math.min(t * fitto, r * giro)) / r;
  const fili: number[][] = [], punte: P2[] = [];
  foglie.forEach((_, i) => {
    const R = rami[di[i][0]], A = arg[di[i][1]], S = sub[di[i][2]], P = punta[A.i];
    const c: P2[] = [[r0, stretti(R, r0, 1.5 * Q, i)], [R0 * 0.25, stretti(R, R0 * 0.25, 2 * Q, i)], [R0 * 0.5, stretti(A, R0 * 0.5, 2.6 * Q, i)], [P * 0.8, stretti(S, P * 0.8, 5, i)], [P, th[i]]];
    const d: number[] = [...pt(...c[0])];
    for (let j = 1; j < c.length; j++) { const [a, s] = c[j - 1], [b, t] = c[j], m = (b - a) * 0.5; d.push(...pt(a + m, s), ...pt(b - m, t), ...pt(b, t)); }
    fili.push(d); punte.push(pt(P, th[i]));
  });
  // Il nome di un argomento può essere alto quanto lo spazio che ha fino ai vicini.
  const mezzi = arg.map(med), n = arg.length;
  const tetto = livelli > 3 ? 195 * Q : livelli > 2 ? 62 : 46;
  const nomi = arg.map((a, i) => {
    const t = mezzi[i], P = punta[i], L = livelli < 3 ? 0 : Math.max(...foglie.slice(a.a, a.b).map((f) => larga(f.n))) * 14, ang = gira(t);
    const vicino = n < 2 ? 9 : Math.min(t - (i ? mezzi[i - 1] : mezzi[n - 1] - TAU), (i < n - 1 ? mezzi[i + 1] : mezzi[0] + TAU) - t);
    const spazio = vicino * P * Math.min(SX, 1), una = Math.min(tetto, spazio / 1.12), dueR = righe(a.x.n, 2), due = Math.min(tetto, spazio / 2.25);
    const doppia = dueR.length > 1 && larga(a.x.n) > 9 && due > una * 0.8, q = pt(P, t), via = L + (livelli > 3 ? 110 : 34);
    return { punta: P, ang, q: [q[0] + Math.cos(ang) * via, q[1] + Math.sin(ang) * via] as P2, corpo: doppia ? due : una, righe: doppia ? dueR : [a.x.n], lungo: L };
  });
  const capi = nomi.map((a): P2 => { const w = largo(a.righe) * a.corpo; return [a.q[0] + Math.cos(a.ang) * w, a.q[1] + Math.sin(a.ang) * w]; });
  // I nomi dei rami stanno sul loro fascio, al raggio dove non ne toccano altri; se serve si fanno più piccoli.
  let corpo = 260 * Q, messi: { q: P2; righe: string[]; box: R4 }[] = [];
  for (; corpo > 60 * Q; corpo *= 0.95) {
    messi = [];
    for (const r of rami) {
      const R = righe(r.x.n, 2), w = largo(R) * corpo * 1.06, h = R.length * corpo * 1.1;
      const buono = [0.33, 0.39, 0.28, 0.45].map((k) => { const q = pt(R0 * k, med(r)); return { q, righe: R, box: [q[0] - w / 2, q[1] - h / 2, w, h] as R4 }; }).find((b) => !messi.some((m) => toccano(m.box, b.box)) && !toccano(b.box, [-r0 * SX, -r0 * 0.8, 2 * r0 * SX, r0 * 1.6]));
      if (!buono) break;
      messi.push(buono);
    }
    if (messi.length === rami.length) break;
  }
  if (messi.length < rami.length) messi = rami.map((r) => ({ q: pt(R0 * 0.36, med(r)), righe: righe(r.x.n, 2), box: [0, 0, 0, 0] }));
  return {
    forma: 'fibre', box: scatola(capi, 90), sx: SX, r0, R0, giro, th, fili, punte, ang: th.map(gira), arg: nomi,
    sub: sub.map((s) => ({ q: pt(punta[s.su] - 210, med(s)), ang: gira(med(s)) })), rami: messi.map((m) => ({ q: m.q, righe: m.righe, corpo })),
  };
}

// ——— Atlante: ogni ramo è un territorio, grande quanto quello che contiene ———
export interface Nome { x: number; y: number; corpo: number; righe: string[] }
export interface Terra { c: number[]; box: R4 }
export interface Atlante {
  forma: 'atlante'; box: R4; S: number; costa: number[]; largo: number[];
  rami: (Terra & { /** Dove si scrive il nome, e quanto è girato. */ mare: [number, number, 'left' | 'right' | 'center', number]; righe: string[]; corpo: number })[]; arg: (Terra & { po: Nome; eti: P2 })[]; sub: Terra[]; foglie: (Terra & { po: Nome })[];
}
const area = (P: P2[]) => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += P[j][0] * P[i][1] - P[i][0] * P[j][1]; return s / 2; };
const centro = (P: P2[]): P2 => { let x = 0, y = 0, s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const c = P[j][0] * P[i][1] - P[i][0] * P[j][1]; s += c; x += (P[j][0] + P[i][0]) * c; y += (P[j][1] + P[i][1]) * c; } return s ? [x / 3 / s, y / 3 / s] : P[0]; };
const taglia = (P: P2[], a: number, b: number, c: number) => {
  const o: P2[] = [];
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const p = P[j], q = P[i], u = a * p[0] + b * p[1] - c, v = a * q[0] + b * q[1] - c;
    if (u <= 0 !== v <= 0) { const t = u / (u - v); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    if (v <= 0) o.push(q);
  }
  return o;
};
const dentro = (P: P2[], x: number, y: number) => { let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) s = !s; return s; };
/** Taglia un territorio a strisce, ognuna con la sua area. (u, v) è la direzione in cui si va: destra o giù. */
function strisce(P: P2[], aree: number[], u: number, v: number): P2[][] {
  const [x, y, w, h] = scatola(P), o: P2[][] = []; let resto = P;
  for (const m of aree.slice(0, -1)) { let a = u * x + v * y, b = a + u * w + v * h; for (let j = 0; j < 30; j++) { const c = (a + b) / 2; if (Math.abs(area(taglia(resto, u, v, c))) < m) a = c; else b = c; } o.push(taglia(resto, u, v, a)); resto = taglia(resto, -u, -v, -a); }
  return [...o, resto];
}
/** Divide un territorio in parti con l'area giusta (diagramma delle potenze). */
function dividi(P: P2[], pesi: number[], dado: () => number): P2[][] {
  const n = pesi.length;
  if (n < 2) return [P];
  const T = Math.abs(area(P)), tot = pesi.reduce((a, b) => a + b, 0), m = pesi.map((p) => (p / tot) * T), c = centro(P), rr = Math.sqrt(T / Math.PI);
  let S = pesi.map((_, i): P2 => { const t = (i / n) * TAU + dado() * 0.5, r = rr * (n < 4 ? 0.35 : 0.3 + 0.3 * dado()); return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; }), W = pesi.map(() => 0), C: P2[][] = [], ot: P2[][] | undefined, err = 9;
  for (let g = 0; g < 130; g++) {
    C = S.map((s, i) => { let Q = P; for (let j = 0; j < n && Q.length; j++) if (j !== i) Q = taglia(Q, 2 * (S[j][0] - s[0]), 2 * (S[j][1] - s[1]), S[j][0] ** 2 + S[j][1] ** 2 - s[0] ** 2 - s[1] ** 2 - W[j] + W[i]); return Q; });
    const A = C.map((Q) => (Q.length > 2 ? Math.abs(area(Q)) : 0)), e = A.reduce((s, a, i) => s + Math.abs(a - m[i]), 0) / T;
    if (A.every((a) => a > 0) && e < err) { err = e; ot = C; }
    if (err < 0.03 && g > 20) break;
    S = S.map((s, i) => { if (!(A[i] > 0)) return s; const q = centro(C[i]); return [s[0] + (q[0] - s[0]) * 0.6, s[1] + (q[1] - s[1]) * 0.6]; });
    W = W.map((w, i) => w + (m[i] - A[i]) * 0.32);
  }
  if (ot) return ot;
  // Parti troppo diverse: a strisce, ognuna con la sua area. Nessuna resta senza posto.
  return strisce(P, m, 1, 0);
}
function atlante(p: Piano, forma: number): Atlante {
  const { rami, arg, sub, foglie } = p, S = Math.sqrt(Math.max(260, foglie.length) / 1655), rap = tra(forma * 1.08, 0.6, 1.83), L = Math.sqrt(6400 * 3500 * rap) * S, H = L / rap;
  const isola = Array.from({ length: 48 }, (_, i): P2 => { const t = (i / 48) * TAU, c = Math.cos(t), s = Math.sin(t); return [(Math.sign(c) * Math.abs(c) ** (2 / 3) * L) / 2, (Math.sign(s) * Math.abs(s) ** (2 / 3) * H) / 2]; });
  /** I punti della costa che toccano un territorio. */
  const riva = (P: P2[]) => { const c: P2[] = []; isola.forEach((q, i) => { const b = isola[(i + 1) % 48]; for (let t = 0; t < 1; t += 0.1) { const z: P2 = [q[0] + (b[0] - q[0]) * t, q[1] + (b[1] - q[1]) * t]; if (dentro(P, z[0] * 0.995, z[1] * 0.995)) c.push(z); } }); return c; };
  // Ogni ramo deve affacciarsi sul mare, perché il suo nome sta lì.
  let dado = caso(7), cR: P2[][] = [], meglio = -1;
  for (let s = 0; s < 24; s++) { const d = caso(7 + s * 101), c = dividi(isola, rami.map((r) => r.b - r.a), d), q = Math.min(...c.map((P) => Math.min(riva(P).length, 12))); if (q > meglio) { meglio = q; cR = c; dado = d; } if (q >= 12) break; }
  // Se qualcuno resta nell'interno, due file: una metà dei rami su una costa, l'altra metà su quella di fronte.
  if (meglio < 5) {
    const T = Math.abs(area(isola)) / foglie.length, m = rami.map((r) => (r.b - r.a) * T), somma = (a: number[]) => a.reduce((s, v) => s + v, 0), largo_ = forma > 1 ? 1 : 0;
    let h = 1; for (let i = 1; i < m.length; i++) if (Math.abs(somma(m.slice(0, i)) * 2 - somma(m)) < Math.abs(somma(m.slice(0, h)) * 2 - somma(m))) h = i;
    const [A, B] = strisce(isola, [somma(m.slice(0, h)), somma(m.slice(h))], 1 - largo_, largo_);
    cR = [...strisce(A, m.slice(0, h), largo_, 1 - largo_), ...strisce(B, m.slice(h).reverse(), largo_, 1 - largo_).reverse()]; dado = caso(7);
  }
  // La costa e i confini si muovono come su una carta vera: lo spostamento dipende solo dal punto, così i vicini combaciano.
  const onde = [[0.0011 / S, 120 * S], [0.0031 / S, 42 * S], [0.0078, 15], [0.021, 4.5]].flatMap(([f, a]) => [0, 1, 2].map(() => { const t = dado() * TAU; return [Math.cos(t) * f, Math.sin(t) * f, dado() * TAU, dado() * TAU, a / 1.6]; }));
  const muovi = ([x, y]: P2): P2 => { let a = x, b = y; for (const [u, v, q, r, m] of onde) { const t = u * x + v * y; a += Math.sin(t + q) * m; b += Math.sin(t + r) * m; } return [a, b]; };
  const linea = (P: P2[], fitto = 22) => { const o: number[] = []; P.forEach((a, i) => { const b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / fitto)); for (let j = 0; j < n; j++) o.push(...muovi([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n])); }); return o; };
  const terra = (P: P2[], fitto?: number): Terra => { const c = linea(P, fitto), q: P2[] = []; for (let i = 0; i < c.length; i += 2) q.push([c[i], c[i + 1]]); return { c, box: scatola(q, 4) }; };
  /** Quanto può essere grande un nome in un territorio convesso, e dove. */
  const posto = (P: P2[], n: string, max: number, quante = 3): Nome => {
    const c = centro(P), [x0, y0, w0, h0] = scatola(P); let m: Nome = { corpo: 0, x: c[0], y: c[1], righe: [n] };
    for (let q = 1; q <= quante; q++) {
      const r = righe(n, q);
      if (r.length < q) break;
      const w = largo(r) / 2 + 0.35, h = r.length * 0.55 + 0.2;
      for (const [dx, dy] of [[0, 0], [0, 0.08], [0, -0.08], [0.08, 0], [-0.08, 0], [0, 0.16], [0, -0.16]]) {
        const x = c[0] + dx * w0, y = c[1] + dy * h0; let a = 0, b = max;
        for (let i = 0; i < 9; i++) { const s = (a + b) / 2; if (dentro(P, x - w * s, y - h * s) && dentro(P, x + w * s, y - h * s) && dentro(P, x + w * s, y + h * s) && dentro(P, x - w * s, y + h * s)) a = s; else b = s; }
        if (a > m.corpo * (q > 1 ? 1.08 : 1) + 0.01) m = { corpo: a, righe: r, x, y };
      }
    }
    if (!m.corpo) m.corpo = 3;
    [m.x, m.y] = muovi([m.x, m.y]);
    return m;
  };
  const aT: Atlante['arg'] = [], sT: Terra[] = [], fT: Atlante['foglie'] = [], confini: P2[][] = [];
  rami.forEach((r) => {
    const A = figli(arg, r.i);
    dividi(cR[r.i], A.map((a) => a.b - a.a), dado).forEach((P, j) => {
      const a = A[j], Z = figli(sub, a.i), po = posto(P, a.x.n, 120 * Math.max(1, S), 3);
      confini[a.i] = P; aT[a.i] = { ...terra(P), po, eti: [po.x, po.y] };
      dividi(P, Z.map((s) => s.b - s.a), dado).forEach((Q, h) => {
        const s = Z[h]; sT[s.i] = terra(Q);
        dividi(Q, foglie.slice(s.a, s.b).map((f) => 1 + larga(f.n) * 0.03), dado).forEach((C, z) => { const po = posto(C, foglie[s.a + z].n, 17, 3); po.corpo = [17, 14, 11, 9, 7, 5].find((c) => c <= po.corpo) ?? 4; fT[s.a + z] = { ...terra(C, 40), po }; });
      });
    });
  });
  // Da vicino il nome dell'argomento sta sul suo confine, nel punto più lontano dai concetti.
  const mezzi = fT.map(({ po }) => [(largo(po.righe) * po.corpo) / 2, po.righe.length * po.corpo * 0.55]), messe: [P2, number][] = [];
  for (const a of arg) {
    const P = confini[a.i], w = larga(a.x.n) * 8 + 6, [bx, by, bw, bh] = aT[a.i].box, vicine = fT.map((f, i) => i).filter((i) => { const q = fT[i].po; return q.x > bx - 300 && q.x < bx + bw + 300 && q.y > by - 90 && q.y < by + bh + 90; }); let best = -1e9;
    P.forEach((q, i) => { const b = P[(i + 1) % P.length]; for (let t = 0.1; t < 1; t += 0.1) {
      const z = muovi([q[0] + (b[0] - q[0]) * t, q[1] + (b[1] - q[1]) * t]); let d = 60;
      for (const v of vicine) { const o = fT[v].po; d = Math.min(d, Math.max(Math.abs(o.x - z[0]) - w - mezzi[v][0], Math.abs(o.y - z[1]) - 9 - mezzi[v][1])); }
      for (const [e, l] of messe) d = Math.min(d, Math.max(Math.abs(e[0] - z[0]) - w - l, Math.abs(e[1] - z[1]) - 24));
      if (d > best) { best = d; aT[a.i].eti = z; }
    } });
    messe.push([aT[a.i].eti, w]);
  }
  // I nomi dei rami stanno in mare, davanti alla loro costa. Se si toccano si fanno più piccoli.
  const bordo: P2[] = [], costa = linea(isola), mg = 45 * S, terre = cR.map((P) => terra(P)), rive = cR.map((P) => { const c = riva(P); return c.length ? c : [centro(P)]; });
  for (let i = 0; i < costa.length; i += 2) bordo.push([costa[i], costa[i + 1]]);
  let corpo = 165 * S, rT: Atlante['rami'] = [];
  for (; corpo > 40 * S; corpo *= 0.94) {
    const B: R4[] = [];
    rT = rami.map((r, i) => {
      const c = rive[i], m: P2 = [c.reduce((s, q) => s + q[0], 0) / c.length, c.reduce((s, q) => s + q[1], 0) / c.length], v = c.reduce((a, b) => (Math.hypot(a[0] - m[0], a[1] - m[1]) < Math.hypot(b[0] - m[0], b[1] - m[1]) ? a : b)), o = muovi(v);
      const nx = (Math.sign(v[0]) * Math.abs((v[0] * 2) / L) ** 2) / L, ny = (Math.sign(v[1]) * Math.abs((v[1] * 2) / H) ** 2) / H, nn = Math.hypot(nx, ny) || 1, u: P2 = [nx / nn, ny / nn];
      // Di fianco se c'è posto; su uno schermo stretto il nome corre in verticale lungo la costa.
      const fianco = Math.abs(u[0]) > (forma > 0.9 ? 0.3 : 0.75), alto = fianco && forma <= 0.9, q = scatola(c), R = righe(r.x.n, (fianco && !alto) || larga(r.x.n) * corpo > q[alto ? 3 : 2] ? 2 : 1), w = largo(R) * corpo, h = R.length * corpo * 1.05;
      const al = !fianco || alto ? 'center' : v[0] < 0 ? 'right' : 'left', bw = alto ? h : w, bh = alto ? w : h, via: P2 = alto ? [Math.sign(u[0]), 0] : fianco ? u : [0, Math.sign(v[1]) || 1];
      // Si allontana dalla costa finché non la tocca più.
      let d = 0, box: R4;
      do { d += 14 * S; const x = o[0] + via[0] * d, y = o[1] + via[1] * d; box = [al === 'left' ? x : al === 'right' ? x - bw : x - bw / 2, y - bh / 2, bw, bh]; } while (d < L && bordo.some(([x, y]) => x > box[0] - mg && x < box[0] + bw + mg && y > box[1] - mg && y < box[1] + bh + mg));
      B.push(box);
      return { ...terre[i], mare: [o[0] + via[0] * d, o[1] + via[1] * d, al, alto ? (Math.sign(u[0]) * Math.PI) / 2 : 0], righe: R, corpo };
    });
    const giu = B.some((a, i) => B.some((b, j) => j > i && toccano([a[0] - 40 * S, a[1] - 40 * S, a[2] + 80 * S, a[3] + 80 * S], b)));
    if (!giu || corpo * 0.94 <= 40 * S) {
      const punti = B.flatMap(([x, y, w, h]): P2[] => [[x, y], [x + w, y + h]]), q = scatola([...isola.map(muovi), ...punti], 170 * S);
      return { forma: 'atlante', box: q, S, costa, largo: isola.flatMap(muovi), rami: rT, arg: aT, sub: sT, foglie: fT };
    }
  }
  throw new Error('atlante');
}

// ——— Metropolitana: ogni ramo è una linea, ogni argomento una fermata ———
export interface Blocco { /** Il ramo minore. */ s: number; x: number; y: number; z: number; w: number; h: number }
export interface Metro {
  forma: 'metro'; box: R4;
  linee: { p: P2[]; /** I punti da smussare. */ curve: boolean[]; targa: P2; righe: string[]; corpo: number }[];
  arg: { q: P2; linee: number[]; lato: 'left' | 'right' | 'center'; righe: string[]; corpo: number; loc: Blocco[] }[];
  /** La fermata al centro, dove si incontrano tutte: quella delle materie disposte a mano non c'è. */
  nodo?: { a: P2; b: P2 };
  zone: { box: [number, number]; s: number }[];
}
export const CX = 1330, CY = 980;
type Cella = [number, number];
interface Percorso { linee: { p: Cella[]; ferme: (number | undefined)[]; targa: P2 }[]; nodo?: number }
const OTTO: Cella[] = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** Le linee crescono dalla fermata centrale, una fermata a testa, senza mai incrociarsi. Si provano molte reti e si tiene la più pulita. */
function rete(p: Piano, forma: number): Percorso {
  const { rami, arg } = p, n = rami.length, M = n > 9 ? 3 : n > 6 ? 2 : 1, mx = (M - 1) / 2;
  // Dove c'è un percorso, vicino al centro stanno le basi.
  const F = rami.map((r) => figli(arg, r.i).map((a) => a.i).sort((a, b) => (arg[a].x.a?.s ?? 0) - (arg[b].x.a?.s ?? 0)));
  const celle = arg.length + n + M, gy = Math.sqrt((celle * 1.3 * CX) / (CY * forma)), gx = (celle * 1.3) / gy;
  const quota = (x: number, y: number) => Math.max(Math.abs(x - mx) / (gx / 2), Math.abs(y) / (gy / 2));
  // Le uscite dalla fermata centrale, in giro.
  const uscite: { c: Cella; da: Cella }[] = [];
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= M; x++) if (y || x < 0 || x >= M) uscite.push({ c: [x, y], da: [tra(x, 0, M - 1), 0] });
  uscite.sort((a, b) => Math.atan2(a.c[1], a.c[0] - mx) - Math.atan2(b.c[1], b.c[0] - mx));
  const dado = caso(11), K = (x: number, y: number) => (x + 40) * 90 + y + 40;
  // Celle piene e diagonali già usate in questa prova: si segna il numero della prova, così non c'è niente da svuotare.
  const pieno = new Uint16Array(8100), tagli = new Uint16Array(32400), taglio = (a: Cella, b: Cella) => (a[0] + b[0] + 80) * 180 + a[1] + b[1] + 80;
  let meglio: Cella[][] | undefined, voto = Infinity;
  const lunga = Math.max(...F.map((f) => f.length));
  for (let prova = 1; prova <= 2200; prova++) {
    const giro = Math.floor(dado() * uscite.length), scelte = rami.map((_, i) => uscite[(giro + Math.floor((i * uscite.length) / n)) % uscite.length]);
    for (let x = 0; x < M; x++) pieno[K(x, 0)] = prova;
    const vie = scelte.map(({ c, da }) => { pieno[K(...c)] = prova; return [da, c]; });
    vie.forEach(([a, b]) => { if (a[0] !== b[0] && a[1] !== b[1]) tagli[taglio(a, b)] = prova; });
    let costo = 0, ok = true;
    for (let g = 0; ok && costo < voto && g < lunga; g++) for (let l = 0; ok && l < n; l++) {
      if (g >= F[l].length) continue;
      const v = vie[l], a = v[v.length - 2], b = v[v.length - 1], d = OTTO.findIndex(([x, y]) => x === Math.sign(b[0] - a[0]) && y === Math.sign(b[1] - a[1]));
      let scelta: Cella | undefined, basso = Infinity, peso = 0;
      for (const gira of [0, 1, -1, 2, -2]) {
        const o = OTTO[(d + gira + 8) % 8], c: Cella = [b[0] + o[0], b[1] + o[1]];
        if (pieno[K(...c)] === prova || (o[0] && o[1] && tagli[taglio(b, c)] === prova)) continue;
        // Due tratti che scendono dalla stessa fermata non lascerebbero posto ai suoi concetti.
        if (Math.abs(gira) === 2 && (o[1] > 0 || b[1] < a[1])) continue;
        const q = quota(...c), vuote = OTTO.reduce((s, [x, y]) => s + (pieno[K(c[0] + x, c[1] + y)] === prova ? 0 : 1), 0);
        const w = [0, 1, 3.5][Math.abs(gira)] + (q > 1 ? (q - 1) * 26 : 0) + (q < quota(...b) ? 0.9 : 0) + (vuote < 2 && g < F[l].length - 1 ? 6 : 0) + (o[0] && o[1] ? 0.25 : 0);
        const s = w + dado() * 2.2;
        if (s < basso) { basso = s; scelta = c; peso = w; }
      }
      if (!scelta) { ok = false; break; }
      if (scelta[0] !== b[0] && scelta[1] !== b[1]) tagli[taglio(b, scelta)] = prova;
      pieno[K(...scelta)] = prova; v.push(scelta); costo += peso;
    }
    if (!ok || costo >= voto) continue;
    const [, , w, h] = scatola(vie.flat()), W = (w + 1) * CX, H = (h + 1) * CY;
    // Conta quanto si vede grande sullo schermo.
    costo += (Math.max(W / forma, H) / CY) * 5;
    if (costo < voto) { voto = costo; meglio = vie; }
  }
  if (!meglio) throw new Error(`metropolitana: nessuna rete per ${p.X.n}`);
  return { nodo: M, linee: meglio.map((v, i) => ({ p: v, ferme: [undefined, undefined, ...F[i]], targa: [v[1][0] * CX, v[1][1] * CY] })) };
}
/** Una rete disposta a mano, se ci sono dentro proprio tutti gli argomenti. */
function aMano(p: Piano): Percorso | undefined {
  if (p.livelli < 4) return undefined;
  const suo = (x: Nodo, id?: string) => !!id && (x.id === id || x.o === id);
  for (const D of Object.values(disposte as unknown as Record<string, { linee: Record<string, { targa: Cella; p: [number, number, string?][] }> }>)) {
    const posto = new Set<number>(), linee = p.rami.map((r) => {
      const l = Object.entries(D.linee).find(([id]) => suo(r.x, id))?.[1];
      return l && { p: l.p.map(([x, y]): Cella => [x, y]), targa: [l.targa[0] * CX, l.targa[1] * CY] as P2, ferme: l.p.map(([, , id]) => { const a = p.arg.find((z) => suo(z.x, id))?.i; if (a !== undefined) posto.add(a); return a; }) };
    });
    if (linee.every(Boolean) && posto.size === p.arg.length) return { linee } as Percorso;
  }
  return undefined;
}
function metro(p: Piano, forma: number): Metro {
  const { arg, sub, foglie, rami } = p, mano = forma > 1.1 ? aMano(p) : undefined, V = mano ?? rete(p, forma);
  const lati = new Map<string, Set<string>>(), passa = new Map<string, number[]>(), dove: Cella[] = [];
  V.linee.forEach((l, i) => l.p.forEach((c, j) => {
    const k = String(c); (passa.get(k) ?? passa.set(k, []).get(k)!).push(i);
    for (const q of [l.p[j - 1], l.p[j + 1]]) if (q) (lati.get(k) ?? lati.set(k, new Set()).get(k)!).add(`${Math.sign(q[0] - c[0])},${Math.sign(q[1] - c[1])}`);
    const f = l.ferme[j]; if (f !== undefined) dove[f] = c;
  }));
  const A = arg.map((a): Metro['arg'][0] => {
    const c = dove[a.i], q: P2 = [c[0] * CX, c[1] * CY], la = lati.get(String(c))!, ha = (x: number, y: number) => la.has(`${x},${y}`);
    // Nomi e concetti stanno dove non passa niente.
    const lato = ha(0, -1) || (ha(-1, -1) && !ha(1, -1)) ? 'left' : ha(1, -1) ? 'right' : 'center', giu = ha(0, 1) ? 'mezzo' : ha(1, 1) ? 'sx' : ha(-1, 1) ? 'dx' : '', spazio = giu ? 740 : 1130;
    const posto = lato === 'center' ? CX * 0.82 : CX * 0.47, nome = [1, 2, 3].map((n) => { const r = righe(a.x.n, n); return { r, c: Math.min(132, posto / largo(r), 290 / r.length) }; }).reduce((m, o) => (o.c > m.c * 1.12 ? o : m));
    // Le vie locali: un ramo minore è una piccola linea, con una fermata per concetto.
    const col = (p.livelli < 3 ? [] : figli(sub, a.i)).map((s) => { const f = foglie.slice(s.a, s.b); return { s: s.i, w: Math.max(larga(s.x.n) * 17, ...f.map((z) => larga(z.n) * 13 + 24)) + 26, h: f.length * 17 + 34 }; });
    const meta = Math.ceil(col.length / 2), file = [col.slice(0, meta), col.slice(meta)].filter((f) => f.length), somma = (f: typeof col) => f.reduce((s, o) => s + o.w, 0), alta = file.reduce((s, f) => s + Math.max(...f.map((o) => o.h)) + 26, 0), loc: Blocco[] = [];
    let y = q[1] + 120;
    for (const f of file) {
      const h = Math.ceil(f.length / 2), sx = f.slice(0, h), z = Math.min(p.livelli > 3 ? 1 : 2.4, 470 / alta, giu === 'mezzo' ? 500 / Math.max(somma(sx), somma(f.slice(h))) : spazio / somma(f));
      let x = giu === 'mezzo' ? q[0] - 60 - somma(sx) * z : giu === 'sx' ? q[0] + 90 - somma(f) * z : giu === 'dx' ? q[0] - 90 : q[0] - (somma(f) * z) / 2;
      f.forEach((o, i) => { if (giu === 'mezzo' && i === h) x = q[0] + 75; loc.push({ ...o, x, y, z }); x += o.w * z; });
      y += Math.max(...f.map((o) => o.h)) * z + 26;
    }
    return { q, linee: [...new Set(passa.get(String(c)))], lato, righe: nome.r, corpo: nome.c, loc };
  });
  const linee = V.linee.map((l, i) => { const R = mano ? [rami[i].x.n] : righe(rami[i].x.n, 2); return { p: l.p.map(([x, y]): P2 => [x * CX, y * CY]), curve: l.ferme.map((f, j) => f === undefined && !V.nodo && j > 0 && j < l.p.length - 1), targa: l.targa, righe: R, corpo: Math.min(mano ? 125 : 150, (CX * 0.86) / (largo(R) + 1.1)) }; });
  const punti = [...A.flatMap(({ q, loc }): P2[] => [[q[0] - CX * 0.5, q[1] - 330], [q[0] + CX * 0.5, q[1] + 200], ...loc.map((o): P2 => [o.x + o.w * o.z, o.y + o.h * o.z])]), ...linee.map((l): P2 => l.targa)];
  return { forma: 'metro', box: scatola(punti, 120), linee, arg: A, nodo: V.nodo ? { a: [0, 0], b: [(V.nodo - 1) * CX, 0] } : undefined, zone: mano ? [{ box: [5.6, 2.72], s: 1 }, { box: [3.55, 1.62], s: 0 }] : [] };
}

export type Figura = Fibre | Atlante | Metro;
export const figura = (X: Nodo, forma: Forma, W: number, H: number): Figura => ({ fibre, atlante, metro })[forma](piano(X), tra(W / H, 0.45, 2.3));
