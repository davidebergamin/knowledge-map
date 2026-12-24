// Il grafo di tutto il sapere, piatto o in 3D: ci si muove, si passa da uno all'altro senza cambiare disegno, e quello che si apre va al centro con i suoi legami accesi.
import { tinta, type Grafo } from './grafo-dati';
import { largoPunto, tavola, type Sguardo } from './grafo-gl';
import { fiore, largo } from './fiori';
import { misura } from './misure';
import { crea, piccolo, tra } from './mondo';

export interface VistaGrafo {
  /** `X`: quello che sta al centro; senza, tutto. */
  vai(X: number | undefined, tre: boolean, subito?: boolean): void;
  ingrandisci(k: number): void; scorri(dx: number, dy: number): void; ferma(): void;
  /** Quale punto è un elemento della pagina. */
  punto(e: HTMLElement): number | undefined;
  prova(): Sguardo & { scritti: number; X?: number };
}
const DURA = 1100, quieto = matchMedia('(prefers-reduced-motion: reduce)');
const dolce = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const rgb = new Map<string, [number, number, number]>();
const numeri = (h: string) => rgb.get(h) ?? rgb.set(h, [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]).get(h)!;
/** Una scritta è più scura del suo punto: si legge meglio sul bianco. */
const scuro = (h: string) => `rgb(${numeri(h).map((v, i) => Math.round((v * 0.8 + [0.05, 0.06, 0.09][i] * 0.2) * 255)).join()})`;

export function disegnaGrafo(scena: HTMLElement, G: Grafo): VistaGrafo | undefined {
  scena.querySelectorAll('.mondo:not(.va)').forEach((e) => e.remove());
  const f = crea('div', 'mondo grafo', '', scena), sotto = crea('canvas', '', '', f), sopra = crea('canvas', '', '', f), penna = sopra.getContext('2d')!;
  crea('i', 'radice', '', f); // Il centro, per i passaggi da un disegno all'altro.
  const raggi = Float32Array.from({ length: G.N }, (_, i) => (i < G.M ? 30 : i < G.T ? 17 : i < G.C ? 7.5 : 2.3));
  const T = tavola(sotto, G, raggi);
  if (!T) { f.remove(); return undefined; }

  const s: Sguardo = { W: 1, H: 1, dpr: 1, c: [0, 0, 0], S: 0.1, m: 0, giro: 0.5, alza: 0.28, occhio: 1000, spento: 0, tinta: 1, forte: 0.1 };
  let X: number | undefined, tre = false, tel = false, sMin = 0.01, S0 = 0.1, colori: string[] = [];
  let acceso: Set<number> | undefined, passa: number | undefined, segno: HTMLAnchorElement | undefined;
  let volo: { t0: number; da: { c: Sguardo['c']; S: number; m: number }; a: { c: Sguardo['c']; S: number; m: number } } | undefined, prima = 0, tinto = 0;
  const x = new Float32Array(G.N), y = new Float32Array(G.N), w = new Float32Array(G.N);
  const S_MAX = 22;
  // Aprendo un argomento i suoi concetti gli vengono tutti intorno, anche quelli che stanno con altri; chiudendolo tornano al loro posto.
  const casa2 = G.p2.slice(), casa3 = G.p3.slice(), petali = (i: number) => [...G.dentro(i)].filter((k) => k !== i);
  let fuoriCasa = new Set<number>(), muove: { t0: number; chi: number[]; da: number[][]; a: number[][] } | undefined;
  const casa = (i: number) => [casa2[i * 2], casa2[i * 2 + 1], casa3[i * 3], casa3[i * 3 + 1], casa3[i * 3 + 2]];
  const dove = (i: number) => [G.p2[i * 2], G.p2[i * 2 + 1], G.p3[i * 3], G.p3[i * 3 + 1], G.p3[i * 3 + 2]];
  const poni = (i: number, v: number[]) => { G.p2[i * 2] = v[0]; G.p2[i * 2 + 1] = v[1]; for (let e = 0; e < 3; e++) G.p3[i * 3 + e] = v[2 + e]; };
  function raduna(subito: boolean) {
    const mete = new Map<number, number[]>();
    for (const i of fuoriCasa) mete.set(i, casa(i));
    fuoriCasa = new Set();
    if (X !== undefined && X >= G.T) {
      const t = X - G.T, ramo = (i: number) => (i < G.C + G.D.s.length ? G.D.s[i - G.C].find((q) => q >> 4 === t)! & 15 : G.ramo[i]);
      const I = petali(X).sort((a, b) => ramo(a) - ramo(b) || a - b), f2 = fiore(I.length, 2), f3 = fiore(I.length, 3), o = dove(X);
      I.forEach((i, k) => { mete.set(i, [o[0] + f2[k][0], o[1] + f2[k][1], o[2] + f3[k][0], o[3] + f3[k][1], o[4] + f3[k][2]]); fuoriCasa.add(i); });
    }
    const chi = [...mete.keys()], a = [...mete.values()];
    if (!chi.length) return;
    if (subito || quieto.matches) { chi.forEach((i, k) => poni(i, a[k])); muove = undefined; T!.sposta(); } else muove = { t0: performance.now(), chi, da: chi.map(dove), a };
  }

  // ——— Dove cade ogni punto sullo schermo: gli stessi conti della scheda grafica ———
  function proietta() {
    const { m, S, c, occhio } = s, a = s.giro * m, b = s.alza * m, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), { p2, p3 } = G;
    for (let i = 0; i < G.N; i++) {
      const X2 = p2[i * 2], Y2 = p2[i * 2 + 1], px = X2 + (p3[i * 3] - X2) * m - c[0], py = Y2 + (p3[i * 3 + 1] - Y2) * m - c[1], pz = p3[i * 3 + 2] * m - c[2];
      const qx = px * ca + pz * sa, qz = pz * ca - px * sa, ry = py * cb - qz * sb, rz = py * sb + qz * cb, v = 1 + (m * rz * S) / occhio;
      w[i] = v;
      if (v > 0.12) { x[i] = s.W / 2 + (qx * S) / v; y[i] = s.H / 2 + (ry * S) / v; } else x[i] = -1e6;
    }
  }
  /** Da uno spostamento sullo schermo a uno nello spazio. */
  function spazio(dx: number, dy: number): [number, number, number] {
    const a = s.giro * s.m, b = s.alza * s.m, X1 = dx / s.S, Y1 = dy / s.S, ry = Y1 * Math.cos(b), rz = -Y1 * Math.sin(b);
    return [X1 * Math.cos(a) - rz * Math.sin(a), ry, X1 * Math.sin(a) + rz * Math.cos(a)];
  }

  // ——— Quello che si guarda ———
  /** Un gruppo di punti visto intero: il suo centro e quanto ingrandire. Chi sta lontanissimo dagli altri non conta. */
  function inquadra(chi: number | undefined, a3: boolean): { c: Sguardo['c']; S: number; m: number } {
    const P = a3 ? G.p3 : G.p2, d = a3 ? 3 : 2, m = a3 ? 1 : 0, bordo = tel ? 26 : 46;
    let I: number[] = chi === undefined ? Array.from({ length: G.C }, (_, i) => i) : [...G.dentro(chi)];
    if (chi !== undefined && chi >= G.T) { // Un argomento con il suo fiore, e ai lati il posto per i nomi.
      const r = largo(petali(chi).length, d) + 3, W = s.W / 2 - (tel ? 62 : 150), H = s.H / 2 - (tel ? 40 : 30);
      return { c: a3 ? [P[chi * 3], P[chi * 3 + 1], P[chi * 3 + 2]] : [P[chi * 2], P[chi * 2 + 1], 0], m, S: Math.min(S_MAX / 2, Math.min(W, H) / r) };
    }
    if (chi !== undefined) I = I.filter((i) => i < G.C);
    const c: Sguardo['c'] = [0, 0, 0];
    for (let e = 0; e < d; e++) { const v = I.map((i) => P[i * d + e]).sort((p, q) => p - q), t = chi === undefined ? 0 : Math.floor(v.length * 0.03); c[e] = (v[t] + v[v.length - 1 - t]) / 2; }
    const lontani = (g: (i: number) => number) => { const v = I.map(g).sort((p, q) => p - q); return v[Math.min(v.length - 1, Math.floor(v.length * (chi === undefined ? (a3 ? 0.985 : 1) : 0.96)))] || 40; };
    const minimo = 60;
    if (a3) { const r = Math.max(minimo, lontani((i) => Math.hypot(P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]))); return { c, m, S: Math.min(S_MAX / 2, (Math.min(s.W, s.H) / 2 - bordo / 2) / r) }; }
    const rx = Math.max(minimo, lontani((i) => Math.abs(P[i * 2] - c[0]))), ry = Math.max(minimo, lontani((i) => Math.abs(P[i * 2 + 1] - c[1])));
    return { c, m, S: Math.min(S_MAX / 2, (s.W / 2 - bordo) / rx, (s.H / 2 - bordo) / ry) };
  }
  function vola(a: { c: Sguardo['c']; S: number; m: number }, subito = false) {
    if (subito || quieto.matches) { volo = undefined; Object.assign(s, a, { c: [...a.c] }); } else volo = { t0: performance.now(), da: { c: [...s.c], S: s.S, m: s.m }, a };
    sveglia();
  }
  /** Accende il punto sotto il cursore con i suoi vicini, o quello che sta al centro. */
  function accendi() {
    const A = new Uint8Array(G.N), vicini = (i: number, v: number, dove: Set<number>) => { A[i] = v; dove.add(i); for (let j = G.da[i]; j < G.da[i + 1]; j++) { A[G.chi[j]] = v; dove.add(G.chi[j]); } };
    acceso = undefined;
    if (X !== undefined) { acceso = G.dentro(X); for (const i of acceso) A[i] = passa === undefined ? 255 : 110; if (X >= G.T) vicini(X, passa === undefined ? 255 : 110, acceso); }
    if (passa !== undefined) { const p = new Set<number>(); vicini(passa, 255, p); if (!acceso) acceso = p; else for (const i of p) acceso.add(i); }
    T!.accendi(A);
    sveglia();
  }
  function colora() {
    const k = new Float32Array(G.N * 3), visti = new Map<number, string>();
    colori = Array.from({ length: G.N }, (_, i) => {
      // I concetti di un argomento che non sta al centro hanno il suo colore: si calcola una volta.
      const su = i >= G.C && G.su[i] !== X ? G.su[i] : -1, h = (su >= 0 && visti.get(su)) || tinta(G, i, X);
      if (su >= 0) visti.set(su, h);
      k.set(numeri(h), i * 3);
      return h;
    });
    T!.colora(k); s.tinta = 0; tinto = performance.now();
  }

  // ——— I nomi ———
  const CELLA = 5, mostra = new Map<number, { a: number; x: number; y: number; corpo: number; peso: number; lato: number }>();
  let posti = new Uint8Array(1), colonne = 1, righe = 1, scritti: { i: number; r: [number, number, number, number] }[] = [];
  function libero(a: number, b: number, c: number, d: number) {
    const i0 = Math.max(0, Math.floor(a / CELLA)), i1 = Math.min(colonne - 1, Math.floor(c / CELLA)), j0 = Math.max(0, Math.floor(b / CELLA)), j1 = Math.min(righe - 1, Math.floor(d / CELLA));
    if (i0 > i1 || j0 > j1) return false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (posti[j * colonne + i]) return false;
    for (let j = j0; j <= j1; j++) posti.fill(1, j * colonne + i0, j * colonne + i1 + 1);
    return true;
  }
  /** Prima i nomi che contano di più; tra pari, quelli che si leggono già. Nessuno ne copre un altro. */
  function scrivi(passo: number) {
    colonne = Math.ceil(s.W / CELLA); righe = Math.ceil(s.H / CELLA);
    if (posti.length !== colonne * righe) posti = new Uint8Array(colonne * righe); else posti.fill(0);
    scritti = [];
    const nuovi = new Set<number>(), massimo = tel ? 130 : 320, solo = X !== undefined ? acceso : undefined, piccoli = tel ? 0.86 : 1;
    const prova = (i: number) => {
      if (nuovi.size >= massimo || nuovi.has(i) || i === passa || x[i] < -40 || x[i] > s.W + 40 || y[i] < -20 || y[i] > s.H + 20) return;
      const grande = s.S / w[i], n = G.nome(i);
      if (!n || (s.m > 0.5 && w[i] > (i < G.M ? 1.7 : 1.4))) return;
      const mio = X !== undefined && (i === X || (X >= G.T && solo!.has(i)));
      let corpo: number, peso = 700, lato = 0;
      if (i < G.M) corpo = tra(19 + grande * 14, 19, 30) * piccoli;
      else if (i < G.T) corpo = tra(12.5 + grande * 9, 12.5, 24) * piccoli;
      else if (i < G.C) { const l = largo(G.D.t[i - G.T][4].reduce((p, q) => p + q, 0), 2) * grande; if (l < 8 && !mio) return; corpo = tra(9.5 + l * 0.055, 11, 19); peso = 600; }
      else { const l = 5.4 * grande; if (l < 9 && !mio) return; corpo = tra(l * 0.42, 11, 14); peso = 500; lato = 1; }
      if (i === X) corpo = Math.max(corpo, tel ? 19 : 24);
      const L = misura(n, corpo, peso), A = corpo * 0.62, g = 3;
      if (!lato) {
        // Un nome non esce dal bordo finché il suo punto si vede.
        const a0 = x[i] < 0 || x[i] > s.W ? x[i] - L / 2 : tra(x[i] - L / 2, 5, Math.max(5, s.W - L - 5));
        // Un'area o una materia si sposta un po' in su o in giù, piuttosto che sparire.
        const prove = i < G.T ? [0, 1, -1, 2, -2, 3, -3] : [0], era = mostra.get(i)?.lato ?? 0, giu = [era, ...prove].find((q) => { const b = y[i] + q * A * 1.1; return libero(a0 - g, b - A - 1, a0 + L + g, b + A + 1); });
        if (giu === undefined) return;
        lato = giu; const b = y[i] + giu * A * 1.1; scritti.push({ i, r: [a0, b - A, a0 + L, b + A] });
      }
      else {
        const r = Math.max(1, largoPunto(raggi[i], grande)) + 4, era = mostra.get(i)?.lato;
        const lati = era ? [era, 1, 2, 3, 4] : [1, 2, 3, 4], qui = (q: number) => (q === 1 ? [x[i] + r, y[i]] : q === 2 ? [x[i] - r - L, y[i]] : q === 3 ? [x[i] - L / 2, y[i] - r - A * 0.7] : [x[i] - L / 2, y[i] + r + A * 0.7]);
        lato = lati.find((q) => { const [a, b] = qui(q); return a > 1 && a + L < s.W - 1 && libero(a - 1, b - A * 0.8, a + L + 2, b + A * 0.8); }) ?? 0;
        if (!lato) return;
        const [a, b] = qui(lato); scritti.push({ i, r: [a, b - A, a + L, b + A] });
      }
      nuovi.add(i);
      const v = mostra.get(i), r = scritti.at(-1)!.r;
      if (v) Object.assign(v, { x: r[0], y: (r[1] + r[3]) / 2, corpo, peso, lato }); else mostra.set(i, { a: 0, x: r[0], y: (r[1] + r[3]) / 2, corpo, peso, lato });
    };
    const giro = (I: Iterable<number>) => { const altri: number[] = []; for (const i of I) if (mostra.has(i)) prova(i); else altri.push(i); if (s.m > 0.5) altri.sort((a, b) => w[a] - w[b]); altri.forEach(prova); };
    const da = (a: number, b: number) => { const I: number[] = []; for (let i = a; i < b; i++) if (x[i] > -40 && x[i] < s.W + 40 && y[i] > -20 && y[i] < s.H + 20 && (!solo || solo.has(i))) I.push(i); return I; };
    if (segno && passa !== undefined) { const r = segno.getBoundingClientRect(), q = scena.getBoundingClientRect(); libero(r.left - q.left, r.top - q.top, r.right - q.left, r.bottom - q.top); }
    if (X !== undefined) prova(X);
    if (X === undefined) { giro(da(0, G.M)); giro(da(G.M, G.T)); } else if (X < G.T) giro(da(G.M, G.T));
    if (passa !== undefined && X === undefined) giro([...acceso!].filter((i) => i >= G.T && i < G.C));
    giro(da(G.T, G.C));
    if (5.4 * s.S * (s.m ? 1.6 : 1) >= 9 || (X !== undefined && X >= G.T)) giro(da(G.C, G.N));

    const { dpr } = s; let cambia = false;
    penna.setTransform(dpr, 0, 0, dpr, 0, 0); penna.clearRect(0, 0, s.W, s.H);
    penna.textBaseline = 'middle'; penna.lineJoin = 'round'; penna.strokeStyle = '#fff';
    for (const [i, v] of [...mostra].reverse()) {
      const vuole = nuovi.has(i) ? 1 : 0;
      if (v.a !== vuole) { v.a = quieto.matches ? vuole : tra(v.a + (vuole ? passo : -passo * 1.6), 0, 1); cambia = true; }
      if (!v.a && !vuole) { mostra.delete(i); continue; }
      const debole = acceso && !acceso.has(i) ? 0.16 : 1, nebbia = 1 - s.m * tra((w[i] - 0.95) / 0.9, 0, 0.75);
      penna.globalAlpha = v.a * debole * nebbia; penna.font = `${v.peso} ${v.corpo}px 'Gabarito Variable', system-ui, sans-serif`;
      penna.lineWidth = v.corpo * 0.3; penna.fillStyle = scuro(colori[i]);
      const n = G.nome(i); penna.strokeText(n, v.x, v.y); penna.fillText(n, v.x, v.y);
    }
    penna.globalAlpha = 1;
    return cambia;
  }

  // ——— Ogni quadro ———
  let quadro = 0, sporco = true, fuori = true, ultimo = 0, vivo = true;
  const sveglia = () => { sporco = true; quadro ||= requestAnimationFrame(gira); };
  function gira(ora: number) {
    quadro = 0;
    if (!vivo) return;
    const dt = Math.min(50, ora - (prima || ora)); prima = ora;
    let ancora = false;
    if (volo) {
      const t = tra((ora - volo.t0) / DURA, 0, 1), e = dolce(t), { da, a } = volo;
      s.S = Math.exp(Math.log(da.S) + (Math.log(a.S) - Math.log(da.S)) * e); s.m = da.m + (a.m - da.m) * e;
      // Avvicinandosi il centro si sposta prima, allontanandosi dopo: quello che si apre resta sempre in vista.
      const q = Math.abs(a.S - da.S) < 1e-6 ? e : (1 / da.S - 1 / s.S) / (1 / da.S - 1 / a.S);
      for (let i = 0; i < 3; i++) s.c[i] = da.c[i] + (a.c[i] - da.c[i]) * q;
      if (t < 1) ancora = true; else volo = undefined;
      sporco = true;
    }
    if (muove) {
      const t = tra((ora - muove.t0) / DURA, 0, 1), e = dolce(t), { chi, da, a } = muove;
      chi.forEach((i, k) => poni(i, da[k].map((v, j) => v + (a[k][j] - v) * e)));
      T!.sposta(); sporco = true;
      if (t < 1) ancora = true; else muove = undefined;
    }
    if (s.tinta < 1) { s.tinta = quieto.matches ? 1 : tra((ora - tinto) / 500, 0, 1); ancora ||= s.tinta < 1; sporco = true; }
    const vuole = passa !== undefined ? 0.85 : X !== undefined ? 0.93 : 0;
    if (Math.abs(s.spento - vuole) > 0.004) { s.spento += (vuole - s.spento) * (quieto.matches ? 1 : 1 - Math.exp(-dt / 90)); ancora = sporco = true; } else s.spento = vuole;
    // In 3D gira piano da solo finché non lo si tocca: è così che si vede la profondità.
    if (tre && !quieto.matches && !dita.size && passa === undefined && ora - ultimo > 2600 && !document.hidden) { s.giro += dt * 0.00006; ancora = sporco = true; }
    if (sporco) {
      sporco = false;
      const lieve = 0.034 - 0.012 * s.m; s.forte = tra(lieve + 0.07 * Math.log2(Math.max(1, s.S / S0)), lieve, 0.36);
      T!.dipingi(s); proietta();
      if (scrivi(dt / 160 || 0.1)) ancora = true;
      if (segno) metti();
    }
    if (ancora) sveglia(); else if (tre && !quieto.matches && !fuori) { /* si riprende quando il puntatore sta fermo */ clearTimeout(attesa); attesa = window.setTimeout(sveglia, 2700); }
    if (!quadro) prima = 0;
  }
  let attesa = 0;

  // ——— Scegliere un nome ———
  /** Il nome sotto il cursore o, se non ce n'è, il punto più vicino. */
  function vicino(px: number, py: number, giro: number) {
    for (const { i, r } of scritti) if (px > r[0] - 3 && px < r[2] + 3 && py > r[1] - 1 && py < r[3] + 1) return i;
    let meglio: number | undefined, d = giro;
    for (let i = 0; i < G.N; i++) {
      if (w[i] < 0.15 || (i >= G.C && !G.nome(i))) continue;
      const a = x[i] - px, b = y[i] - py;
      if (a > giro + 60 || a < -giro - 60 || b > giro + 60 || b < -giro - 60) continue;
      // Da lontano si prendono più volentieri gli argomenti dei concetti, che sono troppo fitti.
      const v = Math.hypot(a, b) - largoPunto(raggi[i], s.S / w[i]) + (i >= G.C ? tra(9 - 4 * s.S, 0, 9) : 0) + (X !== undefined && !acceso?.has(i) ? 16 : 0) + s.m * tra((w[i] - 1) * 14, 0, 12);
      if (v < d) { d = v; meglio = i; }
    }
    return meglio;
  }
  function metti() {
    const i = passa!, r = largoPunto(raggi[i], s.S / w[i]), L = segno!.offsetWidth, A = segno!.offsetHeight, lato = i >= G.C;
    segno!.style.translate = `${Math.round(tra(lato ? x[i] + r + 5 : x[i] - L / 2, 4, s.W - L - 4))}px ${Math.round(tra(y[i] - A / 2, 4, s.H - A - 4))}px`;
  }
  function segnala(i?: number) {
    if (i === passa) return;
    segno?.remove(); segno = undefined; passa = i;
    if (i !== undefined) {
      const h = G.href(i);
      segno = crea('a', 'punto', G.nome(i), f, `--k:${colori[i]};font-size:${i < G.M ? 24 : i < G.T ? 19 : i < G.C ? 17 : 15}px`);
      segno.draggable = false;
      if (h) { segno.href = h.href; if (h.lingua) Object.assign(segno, { target: '_blank', rel: 'noopener', hreflang: h.lingua }); }
      metti();
    }
    scena.classList.toggle('su-un-nome', i !== undefined);
    accendi();
    scena.dispatchEvent(new CustomEvent('sopra', { detail: segno }));
  }

  // ——— Mouse e dita ———
  const dita = new Map<number, [number, number]>();
  let mosso = 0, guarda = 0;
  const qui = (e: MouseEvent): [number, number] => { const b = scena.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const sposta = (dx: number, dy: number) => { const v = spazio(dx, dy), l = 6000; for (let i = 0; i < 3; i++) s.c[i] = tra(s.c[i] - v[i], -l, l); };
  /** Ingrandisce tenendo fermo il punto sotto il cursore. */
  function zoom(k: number, px = s.W / 2, py = s.H / 2) {
    volo = undefined;
    const S = tra(s.S * k, sMin, S_MAX), a = spazio(px - s.W / 2, py - s.H / 2);
    s.S = S;
    const b = spazio(px - s.W / 2, py - s.H / 2);
    for (let i = 0; i < 3; i++) s.c[i] += a[i] - b[i];
    ultimo = performance.now(); sveglia();
  }
  const giu = (e: PointerEvent) => {
    if (e.button > 0 && e.button !== 2) return;
    volo = undefined; ultimo = performance.now();
    dita.set(e.pointerId, qui(e)); mosso = dita.size > 1 ? 99 : 0;
    try { scena.setPointerCapture(e.pointerId); } catch { /* il dito è già andato via */ }
  };
  const muovi = (e: PointerEvent) => {
    const p = qui(e), da = dita.get(e.pointerId);
    fuori = false; ultimo = performance.now();
    if (!da) {
      if (e.pointerType === 'mouse' && !volo) { cancelAnimationFrame(guarda); guarda = requestAnimationFrame(() => segnala(vicino(...p, 34))); }
      return;
    }
    const dx = p[0] - da[0], dy = p[1] - da[1];
    mosso += Math.hypot(dx, dy);
    if (mosso < 5) return;
    if (passa !== undefined) segnala();
    if (dita.size === 1) {
      if (tre && !(e.shiftKey || e.buttons === 2)) { s.giro += dx * 0.005; s.alza = tra(s.alza + dy * 0.005, -1.45, 1.45); } else sposta(dx, dy);
    } else if (dita.size === 2) {
      const altro = [...dita].find(([k]) => k !== e.pointerId)![1], prima = Math.hypot(da[0] - altro[0], da[1] - altro[1]), ora = Math.hypot(p[0] - altro[0], p[1] - altro[1]);
      sposta(dx / 2, dy / 2);
      if (prima > 1) zoom(ora / prima, (p[0] + altro[0]) / 2, (p[1] + altro[1]) / 2);
    }
    dita.set(e.pointerId, p);
    sveglia();
  };
  const su = (e: PointerEvent) => {
    if (!dita.delete(e.pointerId) || e.type === 'pointercancel' || mosso >= 5 || e.button) return;
    const p = qui(e), dito = e.pointerType !== 'mouse', i = vicino(...p, dito ? 30 : 34);
    segnala(i);
    if (!segno) return;
    if (dito && !segno.dispatchEvent(new CustomEvent('toccato', { bubbles: true, cancelable: true }))) return;
    segno.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, metaKey: e.metaKey, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey }));
  };
  const rotella = (e: WheelEvent) => { e.preventDefault(); segnala(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.011 : e.deltaMode ? 0.06 : 0.0022)), ...qui(e)); };
  const via = () => { fuori = true; cancelAnimationFrame(guarda); if (!dita.size) segnala(); };
  const niente = (e: Event) => e.preventDefault();
  /** Il clic del browser arriva dopo il nostro: si apre una volta sola. */
  const doppio = (e: MouseEvent) => { if (e.isTrusted) { e.preventDefault(); e.stopPropagation(); } };
  const eventi = [['pointerdown', giu], ['pointermove', muovi], ['pointerup', su], ['pointercancel', su], ['pointerleave', via], ['wheel', rotella], ['contextmenu', niente], ['click', doppio]] as [string, EventListener][];
  for (const [n, g] of eventi) scena.addEventListener(n, g, { passive: false });

  function misuraScena() {
    const W = scena.clientWidth, H = scena.clientHeight;
    if (!W || !H || (W === s.W && H === s.H)) return;
    const primo = s.W === 1;
    Object.assign(s, { W, H, dpr: Math.min(2, devicePixelRatio || 1), occhio: Math.min(W, H) * 1.5 }); tel = piccolo(W, H);
    for (const t of [sotto, sopra]) { t.width = Math.round(W * s.dpr); t.height = Math.round(H * s.dpr); }
    S0 = inquadra(undefined, false).S; sMin = Math.min(S0, inquadra(undefined, true).S) * 0.6;
    if (!primo) vola(inquadra(X, tre), true);
  }
  misuraScena();
  const occhi = new ResizeObserver(() => { misuraScena(); if (quadro) { cancelAnimationFrame(quadro); quadro = 0; } gira(performance.now()); });
  let aperto = false;
  G.nomi.then(() => vivo && sveglia(), () => {});
  sotto.addEventListener('webglcontextlost', () => { if (vivo) location.reload(); });

  return {
    vai(n, a3, subito) {
      const cambia = n !== X || !aperto;
      segnala(); X = n; tre = a3; ultimo = performance.now() - (aperto ? 0 : 1600);
      if (cambia) { raduna(subito || !aperto); colora(); if (!aperto) s.tinta = 1; accendi(); }
      vola(inquadra(X, tre), subito || !aperto);
      if (!aperto) { aperto = true; s.spento = X === undefined ? 0 : 0.93; gira(performance.now()); occhi.observe(scena); }
    },
    ingrandisci: (k) => zoom(k),
    scorri(dx, dy) { volo = undefined; if (Math.abs(dx) + Math.abs(dy) > 9) vola(inquadra(X, tre)); else { sposta(-dx * s.W, -dy * s.H); sveglia(); } },
    ferma() {
      vivo = false; for (const i of [...fuoriCasa, ...(muove?.chi ?? [])]) poni(i, casa(i));
      cancelAnimationFrame(quadro); cancelAnimationFrame(guarda); clearTimeout(attesa); occhi.disconnect();
      for (const [n, g] of eventi) scena.removeEventListener(n, g);
      scena.classList.remove('su-un-nome');
      setTimeout(() => T.basta(), 1500);
    },
    punto: (e) => (e === segno ? passa : undefined),
    prova: () => ({ ...s, scritti: scritti.length, X }),
  };
}
