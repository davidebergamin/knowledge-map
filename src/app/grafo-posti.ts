// Dove sta ogni nome del grafo, piatto e in 3D. Solo conti: due nomi non si toccano mai nel disegno piatto.
import type { Scena } from './grafo-dati';

export interface Posti { /** Quanto è grande il disegno piatto. */ W: number; H: number; p2: Float64Array; p3: Float64Array; raggio: number }
type Mezzo = { w: number; h: number }[];
const ORO = Math.PI * (3 - Math.sqrt(5));
/** `n` direzioni sparse in modo uguale intorno a un centro. */
const sfera = (i: number, n: number): [number, number, number] => { const y = n < 2 ? 0 : 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y); return [Math.cos(i * ORO) * r, y, Math.sin(i * ORO) * r]; };

/** Se i nomi non ci stanno senza toccarsi il foglio cresce un poco, e si riprova. */
export function posti(S: Scena, mezzo: Mezzo, W0: number, H0: number): Posti {
  let r: Posti & { pari: boolean }, k = 1;
  do r = prova(S, mezzo, W0, H0, k); while (!r.pari && (k *= 1.12) < 3);
  return r;
}
function prova(S: Scena, mezzo: Mezzo, W0: number, H0: number, k: number): Posti & { pari: boolean } {
  const N = S.punti.length, p2 = new Float64Array(N * 2), p3 = new Float64Array(N * 3);
  // Se i nomi sono tanti il foglio cresce, e lo si guarda da più lontano.
  const pieno = mezzo.reduce((s, m) => s + 4 * (m.w + 5) * (m.h + 4), 0) / (W0 * H0), cresce = k * Math.max(1, Math.sqrt(pieno / (S.forma === 'coppia' ? 0.4 : 0.5)));
  const W = W0 * cresce, H = H0 * cresce, raggio = (Math.min(W0, H0) / 2) * 0.94;
  const casa = new Float64Array(N * 2), fermo = new Uint8Array(N);
  const metti = (i: number, x: number, y: number) => { casa[i * 2] = p2[i * 2] = x; casa[i * 2 + 1] = p2[i * 2 + 1] = y; }, metti3 = (i: number, v: number[]) => p3.set(v, i * 3);

  if (S.forma === 'rete') {
    for (const d of [2, 3]) {
      const q = molle(S, N, d, W / H);
      let m = [0, 0, 0]; for (let i = 0; i < N; i++) for (let e = 0; e < d; e++) m[e] += q[i * d + e] / N;
      if (d === 3) { const r = m.map((c, e) => Array.from({ length: N }, (_, i) => Math.abs(q[i * 3 + e] - c)).sort((a, b) => a - b)[Math.floor(N * 0.97)]); for (let i = 0; i < N; i++) { const v = m.map((c, e) => (q[i * 3 + e] - c) / r[e]), l = Math.max(1, Math.hypot(...v)); metti3(i, v.map((x) => (x / l) * raggio)); } }
      else {
        const a: number[] = [], b: number[] = []; for (let i = 0; i < N; i++) { a.push(q[i * 2]); b.push(q[i * 2 + 1]); }
        const x0 = Math.min(...a), x1 = Math.max(...a), y0 = Math.min(...b), y1 = Math.max(...b);
        for (let i = 0; i < N; i++) metti(i, ((a[i] - x0) / (x1 - x0) - 0.5) * W * 0.93, ((b[i] - y0) / (y1 - y0) - 0.5) * H * 0.94);
      }
    }
  } else if (S.forma === 'stella') {
    const rami = S.punti.flatMap((p, i) => (p.su === 0 && i ? [i] : [])), R = rami.length; fermo[0] = 1;
    rami.forEach((i, j) => {
      const foglie = S.punti.flatMap((p, k) => (p.su === i ? [k] : [])), n = foglie.length;
      // Il più legato sta in alto a destra, e si va in senso orario.
      const g = -Math.PI / 3 + (j * 2 * Math.PI) / R, u: [number, number] = [Math.cos(g), Math.sin(g)], v = sfera(j, R);
      metti(i, u[0] * W * 0.27, u[1] * H * 0.27); metti3(i, v.map((x) => x * raggio * 0.56));
      foglie.forEach((k, q) => {
        const f = g + ((q + 0.5) / n - 0.5) * ((2 * Math.PI) / R) * 0.94, l = q % 2 ? 0.46 : 0.385;
        metti(k, Math.cos(f) * W * l, Math.sin(f) * H * l);
        const s = sfera(q, n), z = v.map((x, e) => x + s[e] * 0.34), r = Math.hypot(...z); metti3(k, z.map((x) => (x / r) * raggio));
      });
    });
  } else if (S.forma === 'ponti') {
    const A = S.punti.findIndex((p) => p.tipo === 'nome');
    for (let i = 0; i < A; i++) { const g = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / A; metti(i, Math.cos(g) * W * 0.44, Math.sin(g) * H * 0.46); fermo[i] = +(W > 700); const v = sfera(i, A); metti3(i, v.map((x) => x * raggio)); }
    for (let i = A; i < N; i++) {
      const mie = S.fili.filter((f) => f.b === i).map((f) => f.a), g = i * ORO, m = [0, 1].map((e) => mie.reduce((s, a) => s + p2[a * 2 + e], 0) / mie.length);
      metti(i, m[0] * 1.5 + Math.cos(g) * W * 0.12, m[1] * 1.5 + Math.sin(g) * H * 0.12);
      const s = sfera(i - A, N - A); metti3(i, [0, 1, 2].map((e) => (mie.reduce((t, a) => t + p3[a * 3 + e], 0) / mie.length) * 0.6 + s[e] * raggio * 0.42));
    }
  } else {
    const alto = H > W, lungo = alto ? H : W, largo = alto ? W : H, su = (a: number, b: number): [number, number] => (alto ? [b, a] : [a, b]);
    const fine = (j: number) => lungo / 2 - (alto ? mezzo[j].h : mezzo[j].w) - 6;
    metti(0, ...su(-fine(0), 0)); metti(1, ...su(fine(1), 0)); fermo[0] = fermo[1] = 1; metti3(0, [-raggio, 0, 0]); metti3(1, [raggio, 0, 0]);
    if (S.forma === 'triangolo') {
      const y = S.punti.some((p) => p.gruppo === 0) ? 0.34 : 0.2;
      for (const j of [0, 1]) metti(j, ...su((j ? 1 : -1) * fine(j), largo * y)); metti(2, ...su(0, -largo * (alto ? 0.3 : 0.4))); fermo[2] = 1; metti3(2, [0, -raggio * 0.9, 0]);
      for (const [g, a, b] of [[0, 0, 1], [1, 0, 2], [2, 1, 2]]) {
        const I = S.punti.flatMap((p, i) => (p.gruppo === g ? [i] : [])), n = I.length;
        I.forEach((i, q) => { const r = Math.sqrt(q / n), f = q * ORO, s = sfera(q, n); metti(i, (p2[a * 2] + p2[b * 2]) / 2 + Math.cos(f) * r * W * 0.13, (p2[a * 2 + 1] + p2[b * 2 + 1]) / 2 + Math.sin(f) * r * H * 0.15); metti3(i, [0, 1, 2].map((e) => (p3[a * 3 + e] + p3[b * 3 + e]) / 2 + s[e] * raggio * 0.3)); });
      }
    } else {
      // Ogni tema è una macchia larga quanto le sue idee: prima si fa posto alle macchie, poi alle idee dentro.
      const T = S.punti.flatMap((p, i) => (p.su === -1 ? [i] : [])), di = T.map((t) => S.punti.flatMap((p, i) => (p.su === t ? [i] : [])));
      const forma = alto ? 1.5 : 1.25, area = (i: number) => 4 * (mezzo[i].w + 4) * (mezzo[i].h + 3), m = di.map((I, j) => { const a = [...I, T[j]].reduce((s, i) => s + area(i), 0) / 0.62, h = Math.max(mezzo[T[j]].h * 2, Math.sqrt(a / forma) / 2); return { w: Math.max(mezzo[T[j]].w + 6, a / 4 / h), h }; });
      const dentroL = lungo - (alto ? 2 * (mezzo[0].h + mezzo[1].h) + 44 : 2 * (mezzo[0].w + mezzo[1].w) + 90), [w, hh] = su(dentroL, largo), q = new Float64Array(T.length * 2);
      T.forEach((_, j) => { const r = Math.sqrt(j / T.length) * 0.4; q[j * 2] = Math.cos(j * ORO) * r * w; q[j * 2 + 1] = Math.sin(j * ORO) * r * hh; });
      separa(q, q.slice(), new Uint8Array(T.length), m, w, hh);
      const spostaL = ((alto ? mezzo[0].h - mezzo[1].h : mezzo[0].w - mezzo[1].w) * 1);
      T.forEach((t, j) => {
        const [ox, oy] = su(spostaL, 0), x = q[j * 2] + ox, y = q[j * 2 + 1] + oy, c3 = sfera(j, T.length).map((v, e) => v * raggio * (e ? 0.55 : 0.4)); metti(t, x, y); metti3(t, c3);
        di[j].forEach((i, k) => { const n = di[j].length, r = Math.sqrt((k + 0.8) / n), f = k * ORO, s = sfera(k, n), g = raggio * (0.16 + 0.3 * Math.sqrt(n / S.punti.length)); metti(i, x + Math.cos(f) * r * m[j].w * 1.02, y + Math.sin(f) * r * m[j].h * 1.05); metti3(i, c3.map((v, e) => v + s[e] * g)); });
      });
    }
  }
  const pari = separa(p2, casa, fermo, mezzo, W, H);
  // La palla si schiaccia o si allunga come lo schermo: girando resta sempre dentro.
  const kx = Math.max(1, Math.min(1.75, (W0 * 0.4) / raggio)), ky = Math.max(1, Math.min(1.5, (H0 * 0.43) / raggio));
  for (let i = 0; i < N; i++) { p3[i * 3] *= kx; p3[i * 3 + 1] *= ky; p3[i * 3 + 2] *= kx; }
  return { W, H, p2, p3, raggio: raggio * Math.max(kx, ky), pari };
}
/** Le materie legate si tirano, tutte le altre si spingono. */
function molle(S: Scena, N: number, d: number, forma: number) {
  const p = new Float64Array(N * d), v = new Float64Array(N * d), L = 100;
  for (let i = 0; i < N; i++) { if (d === 3) p.set(sfera(i, N).map((x) => x * 300), i * 3); else { p[i * 2] = Math.cos((i / N) * 2 * Math.PI) * 320 * forma; p[i * 2 + 1] = Math.sin((i / N) * 2 * Math.PI) * 320; } }
  for (let g = 0; g < 500; g++) {
    const caldo = 1 - g / 500;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      let q = 0; const u = [0, 0, 0]; for (let e = 0; e < d; e++) { u[e] = p[i * d + e] - p[j * d + e]; q += u[e] * u[e]; }
      const f = (2600 * caldo) / Math.max(q, 60); for (let e = 0; e < d; e++) { v[i * d + e] += u[e] * f * 0.1; v[j * d + e] -= u[e] * f * 0.1; }
    }
    for (const { a, b, forza = 50 } of S.fili) {
      let q = 0; const u = [0, 0, 0]; for (let e = 0; e < d; e++) { u[e] = p[b * d + e] - p[a * d + e]; q += u[e] * u[e]; }
      const r = Math.sqrt(q) || 1, f = ((r - L) / r) * (0.05 + Math.min(forza, 160) / 1100) * caldo; for (let e = 0; e < d; e++) { v[a * d + e] += u[e] * f; v[b * d + e] -= u[e] * f; }
    }
    for (let i = 0; i < N; i++) for (let e = 0; e < d; e++) { const k = i * d + e; v[k] = (v[k] - p[k] * 0.004 * caldo * (e === 0 && d === 2 ? 1 / forma : 1)) * 0.6; p[k] += v[k]; }
  }
  return p;
}
/** Sposta i nomi quel tanto che basta perché nessuno ne tocchi un altro, restando più vicini possibile al loro posto. Dice se ci è riuscito. */
function separa(p: Float64Array, casa: Float64Array, fermo: Uint8Array, m: Mezzo, W: number, H: number) {
  const N = m.length, G = 700, alto = Math.max(...m.map((x) => x.h)), fila = m.map((_, i) => i), muro = new Uint8Array(N);
  for (let g = 0; g < G; g++) {
    let urti = 0;
    const richiamo = g < G * 0.45 ? 0.03 * (1 - g / (G * 0.45)) : 0;
    if (richiamo) for (let i = 0; i < N; i++) if (!fermo[i]) for (let e = 0; e < 2; e++) p[i * 2 + e] += (casa[i * 2 + e] - p[i * 2 + e]) * richiamo;
    // Dall'alto in basso: ognuno si confronta solo con chi gli sta vicino in altezza.
    fila.sort((a, b) => p[a * 2 + 1] - p[b * 2 + 1]);
    for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) {
      const i = fila[a], j = fila[b], dy = p[j * 2 + 1] - p[i * 2 + 1];
      if (dy > m[i].h + alto + 25) break;
      const dx = p[j * 2] - p[i * 2], ox = m[i].w + m[j].w + 8 - Math.abs(dx), oy = m[i].h + m[j].h + 5 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      if (ox > 5 && oy > 3.5) urti++;
      // Chi è contro il bordo, o accanto a un nome fermo, di lato non può andare: va su o giù.
      const stretto = g > G * 0.25 && (muro[i] || muro[j] || fermo[i] || fermo[j]), e = ox < oy * (stretto ? 0.3 : 1.6) ? 0 : 1, o = (e ? oy : ox) * ((e ? dy : dx) < 0 ? -1 : 1) * 0.52, x = fermo[i] ? 0 : fermo[j] ? 1 : 0.5, y = fermo[j] ? 0 : 1 - x;
      p[i * 2 + e] -= o * x * 1.05; p[j * 2 + e] += o * y * 1.05;
    }
    for (let i = 0; i < N; i++) { const x = p[i * 2], q = (p[i * 2] = Math.max(-W / 2 + m[i].w + 3, Math.min(W / 2 - m[i].w - 3, x))); muro[i] = +(q !== x); p[i * 2 + 1] = Math.max(-H / 2 + m[i].h + 3, Math.min(H / 2 - m[i].h - 3, p[i * 2 + 1])); }
    if (!urti && !richiamo) return true;
  }
  return false;
}
