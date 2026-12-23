// L'albero: tutto già aperto, fino all'ultimo rametto. Avvicinandosi i nomi compaiono, e i rami che portano fin lì restano in vista.
//
// In verticale c'è una sola «finestra» [a, b] sul disegno intero: ingrandire vuol dire stringerla.
// In orizzontale le colonne non si ingrandiscono: si spostano, così un nome sta sempre accanto ai suoi rametti.
// `q` è quanto siamo dentro: 0 l'albero intero, 1 un ramo, 2 un argomento.
import { antenati, type Nodo } from './nodi';

export interface Albero {
  vai(n: Nodo, subito?: boolean, segna?: Nodo): void;
  ingrandisci(quanto: number): void;
  ferma(): void;
  prova(): unknown;
}
interface Opzioni { inizio: boolean; quando(n: Nodo): void; sopra(n?: Nodo): void }

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const penna = document.createElement('canvas').getContext('2d')!;
const FAMIGLIA = "'Gabarito Variable', system-ui, sans-serif";
const larghezze = new Map<string, number>();
function testo(s: string, peso: number) {
  const c = `${peso}${s}`;
  let w = larghezze.get(c);
  if (w === undefined) { penna.font = `${peso} 16px ${FAMIGLIA}`; larghezze.set(c, (w = penna.measureText(s).width / 16)); }
  return w;
}
const PESO = [700, 700, 600, 600, 500];
const MINIMO = 10.6; // sotto questo corpo un nome non si legge: resta il rametto
const tra = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Larghezza di un'etichetta, in «em». */
const righe = (n: Nodo) => n.due ?? [n.n];
const largo = (n: Nodo) => Math.max(...righe(n).map((r) => testo(r, PESO[n.d] ?? 500))) + (n.d === 1 ? 1.7 : n.d === 2 ? 1.3 : 0.5) + (n.ic && n.d ? (n.d === 1 ? 1.55 : 1.5) : 0);
const massimo = (v: Nodo[]) => v.reduce((m, n) => Math.max(m, largo(n)), 0);

/** Un nome lungo su due righe, il più possibile pari. */
function dividi(s: string) {
  const p = s.split(' ');
  if (s.length < 15 || p.length < 2) return undefined;
  const tagli = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(' '), p.slice(i + 1).join(' ')]).filter(([a]) => !/(^| )(e|and|of|della|di)$/.test(a));
  return tagli.sort((a, b) => Math.max(testo(a[0], 700), testo(a[1], 700)) - Math.max(testo(b[0], 700), testo(b[1], 700)))[0];
}
/** I nomi fitti si alternano su più colonne: a ognuno la sua e l'altezza che gli resta. */
function alterna(v: Nodo[], k: number) {
  v.forEach((n, i) => { n.col = i % k; });
  v.forEach((n, i) => {
    const su = v[i - k], giu = v[i + k];
    n.alt = n.y1 - n.y0 + (k > 1 ? Math.max(0, Math.min(su ? n.y0 - su.y1 : 10, giu ? giu.y0 - n.y1 : 10)) : 0);
  });
}
/** Le colonne di un ramo, in «em»: la larghezza del nome più lungo di ognuna. */
const colonneDi = (v: Nodo[]) => [0, 1, 2].map((c) => massimo(v.filter((n) => n.col === c)));

export function albero(scena: HTMLElement, R: Nodo, op: Opzioni): Albero {
  scena.innerHTML = '<canvas class="fili" aria-hidden="true"></canvas><div class="nomi"></div>';
  const tela = scena.querySelector('canvas')!, mini = document.querySelector<HTMLCanvasElement>('.mini')!;
  const nomi = scena.querySelector<HTMLElement>('.nomi')!;
  const g = tela.getContext('2d')!;
  let W = 0, H = 0, M = 0, stretto = false, tel = false, pillole = false, dpr = 1;
  let lati: Nodo[][] = [[], []];

  const profondo = R.f.some((a) => a.f.some((b) => b.f.length));

  // ——— Il disegno intero: a ogni nodo la sua fetta di altezza ———
  function disponi() {
    W = scena.clientWidth; H = scena.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    stretto = W < (profondo ? 1180 : 900); tel = W < 700;
    if (op.inizio || tel || R.f[0]?.due) R.f.forEach((a) => { const r = op.inizio || tel ? dividi(a.n) : undefined; a.due = r && tel && r[1].length > 16 ? [r[0], ...(dividi(r[1]) ?? [r[1]])] : r; });
    for (const c of [tela]) { c.width = W * dpr; c.height = H * dpr; c.style.width = `${W}px`; c.style.height = `${H}px`; }
    // Due lati che pesano uguale; sugli schermi stretti uno solo.
    const F = R.f, peso = (n: Nodo) => (n.f.length ? n.f.reduce((s, f) => s + 14 + f.q * 0.6, 24) : 24);
    let taglio = F.length;
    if (!stretto && F.length > 1) {
      const tot = F.reduce((s, f) => s + peso(f), 0);
      let somma = 0, scarto = Infinity;
      F.slice(0, -1).forEach((f, i) => { somma += peso(f); if (Math.abs(tot - 2 * somma) < scarto) { scarto = Math.abs(tot - 2 * somma); taglio = i + 1; } });
      if (op.inizio) taglio = F.length / 2;
    }
    lati = [F.slice(0, taglio), F.slice(taglio)];
    const min = [0, op.inizio ? (stretto || H > 640 ? 50 : 44) : tel ? 42 : stretto ? 34 : 42, 0, 0, 0], spazio = [stretto || op.inizio ? 10 : 14, 0, 0, 0, 0];
    let due = stretto ? 17 : 20;
    const alto = (n: Nodo, u: number): number => Math.max(n.d === 1 ? min[1] : n.d === 2 ? due : n.d === 3 && !op.inizio ? u * 3.6 : 0, n.f.length ? n.f.reduce((s, f) => s + alto(f, u), 0) + (n.d === 2 ? (n.f.length - 1) * u * 0.7 : 0) : u);
    const totale = (l: Nodo[], u: number) => l.reduce((s, f) => s + alto(f, u) + spazio[0], -spazio[0]);
    const margine = stretto || op.inizio ? 12 : 22, posto = H - margine * 2;
    const peggio = (u: number) => Math.max(...lati.map((l) => totale(l, u)));
    while (due > (stretto ? 16 : op.inizio ? 9.5 : 14.5) && peggio(0) > posto) due -= 0.5;
    let lo = 0, hi = 60;
    for (let i = 0; i < 30; i++) { const u = (lo + hi) / 2; if (peggio(u) > posto) hi = u; else lo = u; }
    const u = Math.max(lo, op.inizio && !stretto ? 0.02 : 0.3);
    M = Math.max(H, peggio(u) + margine * 2);
    const metti = (n: Nodo, y: number, h: number, lato: 0 | 1) => {
      Object.assign(n, { y0: y, y1: y + h, y: y + h / 2, lato });
      if (!n.f.length) return;
      const hh = n.f.map((f) => alto(f, u)), gap = n.d === 2 ? u * 0.7 : 0, t = hh.reduce((a, b) => a + b, 0) + gap * (hh.length - 1);
      // Se il nodo è alto più dei suoi rami, i rami si allargano per riempirlo, ma non troppo.
      const s = t ? Math.min(h / t, n.d === 1 ? 1.6 : 3) : 1;
      let q = y + (h - t * s) / 2;
      n.f.forEach((f, i) => { metti(f, q, hh[i] * s, lato); q += (hh[i] + gap) * s; });
    };
    lati.forEach((l, i) => {
      const t = totale(l, u), aria = l.length > 1 ? Math.min(stretto ? 0 : 40, (posto - t) / (l.length - 1)) : 0;
      let y = (M - t - Math.max(0, aria) * (l.length - 1)) / 2;
      l.forEach((f) => { const h = alto(f, u); metti(f, y, h, i as 0 | 1); y += h + spazio[0] + Math.max(0, aria); });
    });
    for (const l of lati) {
      alterna(l.flatMap((b) => b.f), op.inizio && !stretto ? 2 : 1);
      for (const b of l) {
        const v = b.f.flatMap((t) => t.f), z = (H * 0.86) / (b.y1 - b.y0);
        // Quante colonne: le meno possibili, purché i nomi si leggano tutti.
        const w = W * 0.91 - 194 - Math.min(largo(b) * 21, W < 1180 ? W * 0.17 : W) - Math.min(massimo(b.f) * 17, W < 1180 ? W * 0.2 : W);
        let k = 1, meno = Infinity;
        for (const j of tel ? [1] : [1, 2, 3]) {
          alterna(v, j);
          const c = colonneDi(v), tetto = (w - j * 14) / c.reduce((a, x) => a + x, 0), persi = v.filter((n) => Math.min(n.alt! * z * 0.82, tetto) < 11).length;
          if (persi < meno) { meno = persi; k = j; }
        }
        alterna(v, k);
        b.c2 = colonneDi(b.f); b.c3 = colonneDi(v);
      }
    }
    // Da lontano la pillola ce l'hanno tutti gli argomenti o nessuno.
    pillole = Math.min(...R.f.flatMap((b) => b.f.map((t) => t.y1 - t.y0))) > 25;
    disegnaMini();
  }

  // ——— Dove si guarda ———
  const finestra = { a: 0, b: 1 }, meta = { a: 0, b: 1 };
  let lato: 0 | 1 = 0, fuoco: Nodo = R, segnato: Nodo | undefined, accesa: Nodo | undefined, nascita = 0;
  const righeDi = (n: Nodo) => (n.y1 - n.y0) / Math.max(1, n.q);

  function inquadra(n: Nodo): [number, number] {
    if (n.d === 0 || !profondo) return [0, H];
    const quale = n.d > 2 ? antenati(n)[2] : n;
    const s = quale.y1 - quale.y0;
    let l = s / 0.86;
    if (quale.d === 2) { const r = Math.min(...quale.f.flatMap((x) => x.f.map((c) => c.y1 - c.y0)), Infinity); if (r < Infinity) l = tra(l, (H * r) / 28, (H * r) / (tel ? 18 : 13.8)); }
    else {
      l = Math.max(l, (H * s) / quale.f.length / 150);
      // Sul telefono i nomi non si possono alternare: se sono fitti si scorre.
      if (tel) { const v = quale.f.flatMap((t) => t.f.map((x) => x.y1 - x.y0)).sort((a, b) => a - b); if (v.length) l = Math.min(l, (H * v[Math.floor(v.length * 0.04)]) / 13.4); }
    }
    l = Math.min(l, H);
    let c = n.d > 2 ? n.y : quale.y;
    if (l < s) c = tra(c, quale.y0 - 0.035 * l + l / 2, quale.y1 + 0.06 * l - l / 2); // non ci sta tutto: si parte dall'alto
    if (l < s && n.d <= 2) c = quale.y0 - 0.035 * l + l / 2;
    return [c - l / 2, c + l / 2];
  }
  const dentro = (l: Nodo[], y: number) => l.reduce((m, n) => { const s = (x: Nodo) => (y < x.y0 ? x.y0 - y : y > x.y1 ? y - x.y1 : 0); return s(n) < s(m) ? n : m; }, l[0]);
  function dove() {
    const z = H / (meta.b - meta.a), y = (meta.a + meta.b) / 2;
    const b = dentro(lati[lato].length ? lati[lato] : lati[0], y);
    const t = b?.f.length ? dentro(b.f, y) : undefined;
    if (!profondo || z < 1.3 || !b) return { q: 0, b, t, z };
    const zt = t ? (H * 0.86) / (t.y1 - t.y0) : Infinity;
    const riga = t ? righeDi(t) * z : 0;
    return { q: t && t.f.length && (riga >= 12 || z > zt * 0.8) ? 2 : 1, b, t, z };
  }

  // ——— Le colonne ———
  // x: dove comincia ogni livello; v: verso in cui cresce (−1 a sinistra); o: quanto si vede; m: rametti in colonna o a ventaglio.
  type Lato = { x: number[]; v: number; o: number };
  type Stato = { l: [Lato, Lato]; x0: number; r: number; f: number[]; arco: number; m: number; w: number[]; s2: number; s3: number };
  const CORPI = op.inizio ? [[0, 18, 15.5, 13, 13], [0, 21, 18, 14.5, 13], [0, 17, 20, 16, 15]] : [[0, 17, 15.5, 13, 13], [0, 21, 17, 14, 13], [0, 17, 21, 16, 15.5]];
  function colonne(): Stato {
    const { q, b, t } = dove();
    const f = [...CORPI[q]];
    if (tel || (stretto && !q)) { f[1] = 13; f[2] = q ? 15.5 : 13.5; f[3] = 13.5; f[4] = 14.5; }
    if (!q) {
      if (op.inizio && !stretto) { f[1] = tra(W / 82, 14, 20); f[2] = tra(W / 105, 13, 17); }
      const r = stretto ? 0 : op.inizio ? tra(W * 0.05, 60, 100) : profondo ? 74 : 84, c = W / 2;
      if (stretto) {
        const ampio = W >= 600, x = [0, 8, ampio ? 220 : op.inizio ? 132 : 128, 200, W - 8];
        if (ampio) { f[1] = 16; f[2] = 15.5; }
        const uno = { x, v: 1, o: 1 };
        return { l: [uno, { ...uno, x: [...x] }], x0: -40, r: 0, f, arco: 0, m: 0, w: [0, ampio ? 190 : op.inizio ? 114 : 110, profondo ? (ampio ? 300 : 172) : W - 146, 0, 0], s2: 0, s3: 0 };
      }
      const primi = massimo(R.f) * f[1], x1 = r + tra(W * (op.inizio ? 0.028 : 0.055), 32, 90), x2 = x1 + primi + tra(W * 0.03, 26, 50), x4 = c - 14;
      const w2 = x4 - x2 - (profondo ? tra(W * (op.inizio ? 0.03 : 0.05), 36, 120) : 0);
      const l = [1, -1].map((v) => ({ x: [c, c + v * x1, c + v * x2, 0, c + v * x4], v, o: 1 })) as [Lato, Lato];
      return { l, x0: c, r, f, arco: 1, m: 0, w: [0, 400, w2, 0, 0], s2: op.inizio ? 1 : 0, s3: 0 };
    }
    let x: number[], w = [0, 400, 400, 300, q === 1 ? 0 : 340];
    const figli = b.f, nipoti = q === 1 ? figli.flatMap((y) => y.f) : t!.f, foglie = q === 2 ? t!.f.flatMap((y) => y.f) : [];
    if (tel) {
      if (q === 1) { w = [0, 200, 164, W - 230, 0]; const l2 = Math.min(massimo(figli) * f[2], 164); x = [0, -260, 10, 10 + l2 + 22, W - 10]; }
      else { const l3 = Math.min(massimo(nipoti) * f[3], 126); w = [0, 200, 200, l3 + 8, W - l3 - 52]; x = [0, -460, -240, 10, 10 + l3 + 32]; }
    } else if (q === 1) {
      if (W < 1180) { f[1] = Math.min(f[1], (W * 0.17) / largo(b)); f[2] = Math.min(f[2], (W * 0.2) / massimo(figli)); }
      const x1 = 104, x2 = x1 + largo(b) * f[1] + tra(W * 0.045, 40, 80), x3 = x2 + massimo(figli) * f[2] + tra(W * 0.04, 36, 70);
      w[3] = W - x3 - 90;
      const usati = Math.min(w[3], b.c3!.reduce((s, c) => s + c * f[3] + (c ? 14 : 0), 0)), resto = tra((w[3] - usati) / 3, 0, 90);
      x = [0, x1, x2 + resto * 0.6, x3 + resto * 1.6, W - 22];
      w[3] -= resto * 1.6; w[1] = x[2] - x1 - 14;
    } else {
      const x1 = 26, x2 = x1 + largo(b) * f[1] + 52, x3 = x2 + largo(t!) * f[2] + 66, x4 = x3 + massimo(nipoti) * f[3] + 56;
      const oltre = Math.max(0, x4 + massimo(foglie) * f[4] + 24 - W);
      const resto = Math.max(0, W - 24 - x4 - massimo(foglie) * f[4]), a = Math.min(resto * 0.24, 110), c = Math.max(0, resto - a * 2.6) / 2;
      x = [0, x1, x2, x3 + a, x4 + a * 2.6].map((v) => v - oltre + c);
      w[1] = x[2] - x[1] - 14; w[2] = x[3] - x[2] - 14; w[3] = x[4] - x[3] - 20;
    }
    const attivo = { x, v: 1, o: 1 }, altro: Lato = { x: x.map((v, d) => (lato ? W + 60 + d * 160 : -60 - d * 160)), v: lato ? 1 : -1, o: 0 };
    return { l: lato ? [altro, attivo] : [attivo, altro], x0: q === 1 && !tel ? 48 : -60, r: q === 1 && !tel ? 23 : 0, f, arco: 0, m: 1, w, s2: 0, s3: q === 1 && !tel ? 1 : 0 };
  }
  let ora: Stato, mira: Stato;
  const verso = (a: number, b: number, k: number) => a + (b - a) * k;

  // ——— Un fotogramma ———
  const nodi = new Map<Nodo, { el: HTMLElement; vivo: number; s: string }>();
  let giro = 0, anima = 0, prima = 0;
  function etichetta(n: Nodo) {
    let e = nodi.get(n);
    if (!e) {
      const el = document.createElement(n.href ? 'a' : 'span');
      if (n.href) (el as HTMLAnchorElement).href = n.href;
      if (n.lingua) { (el as HTMLAnchorElement).target = '_blank'; (el as HTMLAnchorElement).rel = 'noopener'; (el as HTMLAnchorElement).hreflang = n.lingua; }
      el.className = `n d${n.d}${n.grigio ? ' grigio' : ''}${n.due ? ' due' : ''}`;
      el.style.setProperty('--k', n.k);
      if (n.ic && n.d) el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 256 256" aria-hidden="true">${n.ic}</svg>`);
      el.append(Object.assign(document.createElement('span'), { textContent: righe(n).join('\n') }));
      (el as HTMLElement & { nodo: Nodo }).nodo = n;
      nomi.append(el);
      nodi.set(n, (e = { el, vivo: 0, s: '' }));
    }
    return e;
  }
  const radice = document.createElement('h2');
  radice.className = 'radice';
  radice.style.setProperty('--k', R.k);
  radice.append(Object.assign(document.createElement('span'), { textContent: R.n }));
  if (R.ic) radice.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 256 256" aria-hidden="true">${R.ic}</svg>`);
  nomi.append(radice);
  const parola = Math.max(...R.n.split(/[\s-]/).map((p) => testo(p, 700)));

  function fotogramma() {
    giro++;
    const S = ora, z = H / (finestra.b - finestra.a), Y = (y: number) => (y - finestra.a) * z;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.lineCap = 'round';
    const su = accesa && new Set(antenati(accesa)), dentroLuce = (n: Nodo) => !accesa || su!.has(n) || antenati(n).includes(accesa);
    const cy0 = verso(H / 2, Y(M / 2), stretto ? 0 : S.arco);
    // Tratti dello stesso colore e spessore si disegnano insieme: sono migliaia.
    const mazzi = new Map<string, Path2D>();
    const mazzo = (k: string, w: number, o: number, pieno = false) => {
      const c = `${k}|${w.toFixed(1)}|${o.toFixed(2)}|${pieno ? 1 : 0}`;
      let p = mazzi.get(c);
      if (!p) mazzi.set(c, (p = new Path2D()));
      return p;
    };
    const curva = (p: Path2D, x1: number, y1: number, x2: number, y2: number) => { const m = (x2 - x1) * 0.55; p.moveTo(x1, y1); p.bezierCurveTo(x1 + m, y1, x2 - m, y2, x2, y2); };
    const maxq = Math.max(...R.f.map((f) => f.q));

    for (const i of [0, 1] as const) {
      const L = S.l[i];
      if (L.o < 0.02) continue;
      // Un nome resta in vista finché si vede qualcosa di suo.
      const ferma = (n: Nodo, h: number) => { const a = Y(n.y0), b = Y(n.y1), c = (a + b) / 2, m = h / 2 + 6; return b - a < h * 1.5 ? c : tra(tra(c, m, H - m), Math.min(a + m, c), Math.max(b - m, c)); };
      const corpo = (n: Nodo, d: number, w: number, s: number, tetto: number) => Math.min(S.f[d], tetto, verso(n.y1 - n.y0, n.alt ?? 0, s) * z * (d < 3 ? 0.78 : 0.82), w / largo(n));
      const scrivi = (n: Nodo, x: number, y: number, f: number, o: number, pieno: boolean) => {
        const w = largo(n) * f;
        if (y < -40 || y > H + 40 || o < 0.05 || x + w < -20 || x - w > W + 20) return w;
        const e = etichetta(n);
        e.vivo = giro;
        const s = `translate(${(x - (w * (1 - L.v)) / 2).toFixed(1)}px,${y.toFixed(1)}px) translateY(-50%) scale(${(f / 16).toFixed(3)})`;
        if (e.s !== s) { e.el.style.transform = s; e.s = s; }
        e.el.style.opacity = o > 0.98 ? '' : o.toFixed(2);
        e.el.classList.toggle('p', pieno);
        e.el.classList.toggle('sx', L.v < 0);
        e.el.classList.toggle('via', !!fuoco.d && antenati(fuoco).includes(n));
        e.el.classList.toggle('segnato', n === segnato);
        return w;
      };
      for (const b of lati[i]) {
        if (Y(b.y1) < -60 || Y(b.y0) > H + 60) continue;
        const giu = nascita, ny = (b.y - M / 2) / (M / 2);
        const arco = S.arco * L.v * -(ny * ny) * W * 0.035;
        const luce = dentroLuce(b), o1 = L.o * (luce ? 1 : 0.22);
        const f1 = Math.min(S.f[1], S.w[1] / largo(b)), h1 = f1 * (b.due ? 0.66 + 1.12 * b.due.length : 2.3), y1 = verso(cy0, ferma(b, h1), giu);
        const x1 = verso(S.x0, L.x[1] + arco, giu);
        const w1 = scrivi(b, x1, y1, f1, o1 * giu, true);
        const fine1 = x1 + L.v * w1;
        // Il ramo grosso, che si assottiglia.
        if (S.x0 > -50 || S.m > 0.5) {
          const s1 = 2.2 + 6.5 * Math.sqrt(b.q / maxq), a = S.x0 + L.v * Math.max(0, S.r - 6), p = mazzo(b.k, 0, o1, true), m = (x1 - a) * 0.55, t = s1 * 0.42;
          p.moveTo(a, cy0 - s1); p.bezierCurveTo(a + m, cy0 - s1, x1 - m, y1 - t, x1 + L.v * 6, y1 - t);
          p.lineTo(x1 + L.v * 6, y1 + t); p.bezierCurveTo(x1 - m, y1 + t, a + m, cy0 + s1, a, cy0 + s1); p.closePath();
        }
        // Quanto si spostano le colonne alternate, e il corpo con cui ci stanno tutte.
        const spazi = (c: number[], s: number, f: number, w: number) => {
          const usate = c.filter(Boolean).length, tetto = s > 0.01 ? Math.min(f, (w - usate * 14) / c.reduce((a, b) => a + b, 0)) : f;
          return { tetto, x: c.map((_, j) => c.slice(0, j).reduce((a, b) => a + b * tetto + 14, 0) * s) };
        };
        // In un ramo dai nomi lunghi la prima colonna comincia più vicina.
        const manca = S.s2 * tra(b.c2!.reduce((s, c) => s + c * Math.min(S.f[2], 12.5) + (c ? 14 : 0), 0) - S.w[2], 0, Math.max(0, L.v * (L.x[2] + arco * 1.2 - fine1) - 32) + tra(W * 0.02, 20, 40));
        const dietro = Math.min(manca, Math.max(0, L.v * (L.x[2] + arco * 1.2 - fine1) - 32));
        const C2 = spazi(b.c2!, S.s2, S.f[2], S.w[2] + manca), C3 = spazi(b.c3!, S.s3, S.f[3], S.w[3]);
        for (const t of b.f) {
          if (Y(t.y1) < -30 || Y(t.y0) > H + 30) continue;
          const o2 = L.o * (dentroLuce(t) ? 1 : 0.16), f2 = Math.max(corpo(t, 2, S.w[2], S.s2, C2.tetto), 0), si2 = f2 >= MINIMO - 0.8;
          const y2 = verso(y1, ferma(t, f2 * 1.7), giu), x2b = verso(x1, L.x[2] - L.v * dietro + arco * 1.2, giu), x2 = x2b + L.v * C2.x[t.col ?? 0] * giu;
          const w2 = si2 ? scrivi(t, x2, y2, f2, o2 * giu, S.m > 0.5 ? (t.y1 - t.y0) * z >= f2 * 1.62 : pillole) : 0;
          const f = Math.sqrt(t.q / Math.max(1, b.q));
          const pt = mazzo(t.k, 1.2 + 3.6 * f, o2 * 0.85);
          curva(pt, fine1 - L.v * 3, y1, x2b + L.v * 3, y2);
          if (Math.abs(x2 - x2b) > 1) pt.lineTo(x2 + L.v * 3, y2);
          if (!t.f.length) continue;
          const fine2 = x2 + L.v * w2, x4 = L.x[4];
          const vent = fine2 + (x4 - fine2) * 0.36, x3b = verso(vent, L.x[3], S.m) * giu + fine2 * (1 - giu);
          for (const s of t.f) {
            if (Y(s.y1) < -10 || Y(s.y0) > H + 10) continue;
            const x3 = x3b + L.v * C3.x[s.col ?? 0] * S.m, os = L.o * (dentroLuce(s) ? 1 : 0.13), f3 = corpo(s, 3, S.m > 0.5 ? S.w[3] : Math.abs(x4 - x3) - 26, S.s3, C3.tetto), si3 = f3 >= MINIMO;
            const y3 = verso(y2, si3 ? ferma(s, f3 * 1.5) : Y(s.y), giu);
            const ps = mazzo(s.k, si3 ? 1.8 : 1, os * (si3 ? 0.7 : 0.5));
            curva(ps, fine2, y2, x3b, y3);
            if (Math.abs(x3 - x3b) > 1) ps.lineTo(x3, y3);
            const w3 = si3 ? scrivi(s, x3, y3, f3, os * giu, false) : 0;
            const fine3 = x3 + L.v * w3, x4b = verso(fine2, x4, giu);
            const riga = s.f.length ? (s.f[0].y1 - s.f[0].y0) * z : 0, f4 = Math.min(S.f[4], riga * 0.82), si4 = f4 >= MINIMO && S.m > 0.5 && S.w[4] > 60;
            const p = mazzo(s.k, si4 ? 1.3 : 0.75, os * (si4 ? 0.5 : 0.4)), punti = mazzo(s.k, 0, os * 0.85, true), raggio = tra(riga * 0.28, 0.8, si4 ? 3.4 : 2.2);
            // Da lontano le punte non finiscono tutte in riga: è una chioma, non un blocco.
            const chioma = L.v * (1 - S.m) * giu * tra(W * 0.05, 22, 70);
            for (let j = 0; j < s.f.length; j++) {
              const c = s.f[j], xf = x4b - chioma * (((Math.round(c.y0 * 97) * 7919) % 101) / 101) ** 1.6;
              const y4 = verso(y2, Y(c.y), giu);
              if (y4 < -12 || y4 > H + 12) continue;
              curva(p, fine3, y3, xf, y4);
              punti.moveTo(xf + raggio, y4); punti.arc(xf, y4, raggio, 0, 7);
              if (si4) { const w = S.w[4] / largo(c); scrivi(c, x4b + 7, y4, Math.max(MINIMO, Math.min(f4, w)), os * giu, false); }
            }
          }
        }
      }
    }
    for (const [c, p] of mazzi) {
      const [k, w, o, pieno] = c.split('|');
      g.globalAlpha = +o;
      if (pieno === '1') { g.fillStyle = k; g.fill(p); } else { g.strokeStyle = k; g.lineWidth = +w; g.stroke(p); }
    }
    for (const [n, e] of nodi) if (e.vivo !== giro) { e.el.remove(); nodi.delete(n); }
    const r = S.r;
    radice.hidden = r < 8;
    radice.style.cssText += `;width:${(r * 2).toFixed(1)}px;height:${(r * 2).toFixed(1)}px;transform:translate(${(S.x0 - r).toFixed(1)}px,${(cy0 - r).toFixed(1)}px);font-size:${Math.min(r * 0.33, (r * 1.72) / parola).toFixed(1)}px`;
    radice.classList.toggle('piccola', r < 45);
  }

  function passo(t: number) {
    const dt = Math.min(50, t - (prima || t - 16)), k = quieto.matches ? 1 : 1 - Math.exp(-dt / 105);
    prima = t;
    let resta = 0;
    const va = (a: number, b: number, soglia: number) => { const d = b - a; if (Math.abs(d) < soglia) return b; resta++; return a + d * k; };
    const passoY = (finestra.b - finestra.a) / H * 0.1;
    finestra.a = va(finestra.a, meta.a, passoY); finestra.b = va(finestra.b, meta.b, passoY);
    nascita = va(nascita, 1, 0.002);
    for (const i of [0, 1] as const) {
      const a = ora.l[i], b = mira.l[i];
      a.x = a.x.map((x, d) => va(x, b.x[d], 0.3)); a.v = va(a.v, b.v, 0.01); a.o = va(a.o, b.o, 0.01);
    }
    ora.x0 = va(ora.x0, mira.x0, 0.3); ora.r = va(ora.r, mira.r, 0.2); ora.arco = va(ora.arco, mira.arco, 0.01); ora.m = va(ora.m, mira.m, 0.01); ora.s2 = va(ora.s2, mira.s2, 0.01); ora.s3 = va(ora.s3, mira.s3, 0.01);
    ora.f = ora.f.map((x, d) => va(x, mira.f[d], 0.05)); ora.w = ora.w.map((x, d) => va(x, mira.w[d], 0.5));
    fotogramma();
    anima = resta ? requestAnimationFrame(passo) : 0;
    if (!anima) prima = 0;
  }
  function muovi() { mira = colonne(); segnaMini(); if (!anima) anima = requestAnimationFrame(passo); }
  const copia = (s: Stato): Stato => ({ ...s, l: s.l.map((l) => ({ ...l, x: [...l.x] })) as [Lato, Lato], f: [...s.f], w: [...s.w] });
  function subitoLi() { Object.assign(finestra, meta); mira = colonne(); ora = copia(mira); }

  // ——— Spostarsi ———
  function limita() {
    const l = tra(meta.b - meta.a, H / 90, Math.max(H, M));
    let a = (meta.a + meta.b) / 2 - l / 2;
    a = l >= M ? (M - l) / 2 : tra(a, 0, M - l);
    meta.a = a; meta.b = a + l;
  }
  // Muovendosi a mano, il ramo su cui si è finiti diventa quello di cui parla la pagina.
  let attesa = 0;
  function assesta() {
    clearTimeout(attesa);
    attesa = window.setTimeout(() => {
      const { q, b, t } = dove(), n = q === 0 ? R : q === 1 ? b : t!;
      if (n !== fuoco && !(antenati(fuoco).includes(n) && fuoco.d > 2)) { fuoco = n; segnato = undefined; op.quando(n); muovi(); }
    }, 260);
  }
  function zoom(quanto: number, y = H / 2, x = W / 2) {
    if (!profondo) return;
    const prima = dove().q, c = meta.a + (y / H) * (meta.b - meta.a), l = (meta.b - meta.a) / quanto;
    if (!prima && quanto > 1 && !stretto) lato = x < W / 2 ? 1 : 0;
    meta.a = c - (y / H) * l; meta.b = meta.a + l;
    limita(); muovi(); assesta();
  }
  const dita = new Map<number, [number, number]>();
  let tirato = false, partenza: [number, number] = [0, 0], distanza = 0;
  const giu = (e: PointerEvent) => {
    if (e.button) return;
    if (!dita.size) { tirato = false; partenza = [e.clientX, e.clientY]; }
    dita.set(e.pointerId, [e.clientX, e.clientY]);
    distanza = 0;
  };
  const sposta = (e: PointerEvent) => {
    const p = dita.get(e.pointerId);
    if (!p) return;
    if (!tirato && Math.hypot(e.clientX - partenza[0], e.clientY - partenza[1]) < 7 && dita.size < 2) return;
    tirato = true;
    dita.set(e.pointerId, [e.clientX, e.clientY]);
    const box = scena.getBoundingClientRect();
    if (dita.size === 2) {
      const [a, b] = [...dita.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (distanza) zoom((d / distanza) ** 1.6, (a[1] + b[1]) / 2 - box.top, (a[0] + b[0]) / 2 - box.left);
      distanza = d;
      return;
    }
    const s = ((e.clientY - p[1]) / H) * (meta.b - meta.a);
    meta.a -= s; meta.b -= s; limita();
    if (!quieto.matches) Object.assign(finestra, { a: verso(finestra.a, meta.a, 0.6), b: verso(finestra.b, meta.b, 0.6) });
    muovi(); assesta();
  };
  const su = (e: PointerEvent) => { dita.delete(e.pointerId); distanza = 0; };
  const rotella = (e: WheelEvent) => {
    e.preventDefault();
    const box = scena.getBoundingClientRect(), d = e.deltaMode ? e.deltaY * 30 : e.deltaY;
    // Sul telefono e sugli alberi più alti dello schermo la rotella scorre; altrove avvicina.
    if (!profondo || (e.shiftKey && !e.ctrlKey)) { const s = (d / H) * (meta.b - meta.a); meta.a += s; meta.b += s; limita(); muovi(); return; }
    zoom(Math.exp(-tra(d, -120, 120) * (e.ctrlKey ? 0.011 : 0.0032)), e.clientY - box.top, e.clientX - box.left);
  };
  const clic = (e: MouseEvent) => { if (tirato) { e.preventDefault(); e.stopPropagation(); tirato = false; } };
  const sopra = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || dita.size) return;
    const n = ((e.target as HTMLElement).closest?.('.n') as (HTMLElement & { nodo?: Nodo }) | null)?.nodo;
    if (n === accesa) return;
    accesa = n; op.sopra(n); muovi();
  };
  const fuori = () => { if (accesa) { accesa = undefined; op.sopra(); muovi(); } };
  const ascolti: [string, (e: never) => void, AddEventListenerOptions?][] = [['pointerdown', giu], ['wheel', rotella, { passive: false }], ['click', clic, { capture: true }], ['pointerover', sopra], ['pointerleave', fuori], ['dragstart', (e: Event) => e.preventDefault()]];
  for (const [t, f, o] of ascolti) scena.addEventListener(t, f as EventListener, o);
  addEventListener('pointermove', sposta); addEventListener('pointerup', su); addEventListener('pointercancel', su);
  const largoTasto = (e: FocusEvent) => { const n = (e.target as HTMLElement & { nodo?: Nodo }).nodo; if (n && (e.target as HTMLElement).matches(':focus-visible')) { accesa = n; op.sopra(n); muovi(); } };
  nomi.addEventListener('focusin', largoTasto); nomi.addEventListener('focusout', fuori);
  // Il browser non deve spostare da solo il riquadro per mostrare un nome.
  scena.addEventListener('scroll', () => { scena.scrollTop = scena.scrollLeft = 0; });

  // ——— L'albero intero in piccolo: dice dove siamo ———
  const LM = 128, HM = 72;
  let fondo: HTMLCanvasElement;
  function disegnaMini() {
    mini.width = LM * dpr; mini.height = HM * dpr;
    fondo = document.createElement('canvas'); fondo.width = mini.width; fondo.height = mini.height;
    const c = fondo.getContext('2d')!;
    c.scale(dpr, dpr);
    lati.forEach((l, i) => l.forEach((b) => {
      const v = i ? -1 : 1, x = LM / 2, y = (n: Nodo) => 5 + (n.y / M) * (HM - 10);
      c.strokeStyle = c.fillStyle = b.k; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, HM / 2); c.bezierCurveTo(x + v * 11, HM / 2, x + v * 9, y(b), x + v * 21, y(b)); c.stroke();
      c.lineWidth = 0.8;
      for (const t of b.f) { c.beginPath(); c.moveTo(x + v * 21, y(b)); c.bezierCurveTo(x + v * 31, y(b), x + v * 29, y(t), x + v * 40, y(t)); c.lineTo(x + v * 58, y(t)); c.stroke(); }
    }));
    c.fillStyle = R.k; c.beginPath(); c.arc(LM / 2, HM / 2, 4.5, 0, 7); c.fill();
    segnaMini();
  }
  function segnaMini() {
    if (!fondo) return;
    const c = mini.getContext('2d')!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, mini.width, mini.height); c.globalAlpha = dove().q ? 0.32 : 1; c.drawImage(fondo, 0, 0); c.globalAlpha = 1;
    if (!dove().q) return;
    const y = (v: number) => 5 + (v / M) * (HM - 10), a = y(meta.a), b = Math.max(a + 5, y(meta.b)), x = lato ? 2 : LM / 2 + 3;
    c.save(); c.scale(dpr, dpr); c.beginPath(); c.roundRect(x, a, LM / 2 - 5, b - a, 3); c.clip(); c.clearRect(0, 0, LM, HM); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fondo, 0, 0); c.restore();
    c.scale(dpr, dpr); c.strokeStyle = '#171a24'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(x, a, LM / 2 - 5, b - a, 3); c.stroke();
  }
  mini.onclick = (e) => {
    const box = mini.getBoundingClientRect(), x = (e.clientX - box.left) / box.width, y = (((e.clientY - box.top) / box.height) * HM - 5) / (HM - 10) * M;
    const l = lati[x < 0.5 ? 1 : 0];
    if (Math.abs(x - 0.5) < 0.05 || !l.length) return op.quando(vai(R));
    op.quando(vai(dentro(l, y)));
  };

  function vai(n: Nodo, subito = false, segna?: Nodo) {
    clearTimeout(attesa);
    fuoco = n; segnato = segna ?? (n.d > 2 ? n : undefined); accesa = undefined;
    if (n.d) lato = n.lato;
    [meta.a, meta.b] = inquadra(segna ?? n);
    limita();
    if (subito) subitoLi();
    muovi();
    return n;
  }
  const misura = new ResizeObserver(() => {
    if (scena.clientWidth === W && scena.clientHeight === H) return;
    disponi(); vai(fuoco, true, segnato);
  });
  disponi(); subitoLi(); [meta.a, meta.b] = [0, H]; limita(); subitoLi();
  misura.observe(scena);

  return {
    vai: (n, subito, segna) => void vai(n, subito, segna),
    ingrandisci: (k) => zoom(k),
    ferma() {
      cancelAnimationFrame(anima); clearTimeout(attesa); misura.disconnect();
      for (const [t, f, o] of ascolti) scena.removeEventListener(t, f as EventListener, o);
      removeEventListener('pointermove', sposta); removeEventListener('pointerup', su); removeEventListener('pointercancel', su);
    },
    // Per i controlli automatici: porta subito tutto alla fine del movimento.
    prova: () => { cancelAnimationFrame(anima); anima = 0; nascita = 1; subitoLi(); fotogramma(); return { ...dove(), nodi, W, H }; },
  };
}
