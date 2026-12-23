// La carta su cui stanno tutti i disegni: è grande quanto serve perché ci siano dentro tutti i nomi, e ci si avvicina come su una mappa.
// Da lontano si vede com'è fatto l'insieme; da vicino ogni nome si legge, lì dov'è.
import type { Nodo } from './nodi';

export type Riquadro = [x: number, y: number, w: number, h: number];
export interface Pezzi { f: HTMLElement; W: number; H: number; tel: boolean }
export interface Posto { q: Riquadro; s?: number }
export interface Disegno {
  w: number; h: number;
  /** Dove sta ogni cosa a cui ci si può avvicinare, e quanto è rimpicciolito quello che contiene. */
  posti: Map<Nodo, Posto>;
  /** Da dove si comincia sul telefono, dove tutto intero sarebbe illeggibile: dall'inizio, o da un punto. */
  avvio?: number | [number, number];
  /** Quanto si può ingrandire un disegno piccolo per riempire lo schermo. */
  massimo?: number;
  /** Quanto ci si avvicina, al più, andando su un argomento. */
  tetto?: number;
  /** Un disegno più alto dello schermo, che si scorre come una pagina. */
  lungo?: boolean;
  /** Quello che resta fermo in alto mentre si scorre: da dove parte, di quanto può scendere, a che altezza si ferma. */
  fermi?: { e: HTMLElement; da: number; a: number; su: number }[];
}
export interface Vista { vai(n: Nodo | undefined, subito?: boolean, segna?: Nodo): void; ingrandisci(k: number): void; scorri(dx: number, dy: number): void; ferma(): void; prova(): { k: number; k0: number; disegno: Disegno } }

const penna = document.createElement('canvas').getContext('2d')!, larghe = new Map<string, number>();
export const misura = (s: string, corpo: number, peso = 600) => {
  const c = peso + s;
  let w = larghe.get(c);
  if (w === undefined) { penna.font = `${peso} 20px 'Gabarito Variable', system-ui, sans-serif`; larghe.set(c, (w = penna.measureText(s).width / 20)); }
  return w * corpo;
};
export const crea = <K extends keyof HTMLElementTagNameMap>(tag: K, classe = '', testo = '', su?: Element, stile = '') => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (testo) e.textContent = testo;
  if (stile) e.style.cssText = stile;
  su?.append(e);
  return e;
};
export const tra = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Il corpo dei nomi più piccoli, prima di ingrandire o rimpicciolire. */
const CORPO = 13;

// ——— La camera ———
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
export function mondo(scena: HTMLElement, classe: string, disegna: (p: Pezzi) => Disegno, quando: (n: Nodo | undefined) => void): Vista {
  scena.querySelectorAll('.mondo').forEach((e) => e.remove());
  const f = crea('div', `mondo ${classe}`, '', scena);
  let W = 0, H = 0, tel = false, D!: Disegno, k = 1, x = 0, y = 0, k0 = 1, kMin = 1, kMax = 8, leggo = 4;
  let fuoco: Nodo | undefined, giro = 0, attesa = 0;

  function limita() {
    k = tra(k, kMin, kMax);
    const w = D.w * k, h = D.h * k, m = k > k0 * 1.2 ? 40 : 0;
    x = w <= W ? (W - w) / 2 : tra(x, W - w - m, m);
    y = h <= H ? (H - h) / 2 : tra(y, H - h - m, m);
  }
  function mostra() {
    limita();
    f.style.transform = `translate(${x}px,${y}px) scale(${k})`;
    f.style.setProperty('--f', String(Math.min(1, (k0 / k) ** 0.75)));
    f.classList.toggle('vicino', k >= leggo * 0.55);
    for (const q of D.fermi ?? []) q.e.style.transform = `translateY(${tra(q.su - y / k - q.da, 0, Math.max(0, q.a))}px)`;
  }
  const muove = () => { f.classList.add('moto'); clearTimeout(attesa); attesa = window.setTimeout(posa, 170); };
  /** Il movimento è finito: il disegno torna nitido e si dice su che ramo siamo. */
  function posa() {
    f.classList.remove('moto');
    if (giro) return muove();
    const n = qui();
    if (n !== fuoco && libera) { fuoco = n; quando(n); }
  }
  let libera = false;
  function qui(): Nodo | undefined {
    if (k < k0 * 1.5 || D.lungo) return undefined;
    const cx = (W / 2 - x) / k, cy = (H / 2 - y) / k;
    let meglio: Nodo | undefined, d = Infinity;
    for (const [n, { q: [a, b, w, h], s }] of D.posti) {
      if (n.d !== 2 || !s) continue;
      const e = Math.hypot(Math.max(a - cx, 0, cx - a - w), Math.max(b - cy, 0, cy - b - h));
      if (e < d) { d = e; meglio = n; }
    }
    if (!meglio) return undefined;
    return d * k < H * 0.35 && D.posti.get(meglio)!.s! * CORPO * k >= 9.5 ? meglio : meglio.su;
  }
  /** Dove mettersi per vedere bene una cosa. */
  function inquadra(n?: Nodo): [number, number, number] {
    const p = n && D.posti.get(n);
    if (D.lungo) return [k0, 0, p ? 62 - p.q[1] * k0 : 0];
    if (!p && Array.isArray(D.avvio)) { const c = Math.max(k0, tra(k0 * 1.9, 0, 0.62)); return [c, W / 2 - D.avvio[0] * c, H / 2 - D.avvio[1] * c]; }
    if (!p) return D.avvio !== undefined && tel ? [1, Math.min(0, W - D.w), 0] : [k0, (W - D.w * k0) / 2, tel ? 0 : (H - D.h * k0) / 2];
    const [a, b, w, h] = p.q, c = tra(Math.min((W * 0.94) / w, (H * 0.92) / h, p.s ? 15.5 / (CORPO * p.s) : Infinity, D.tetto ?? Infinity), kMin, kMax);
    // Sul telefono conta leggere: se non ci sta in larghezza si parte dall'inizio.
    const l = tel && p.s ? tra(12 / (CORPO * p.s), c, kMax) : c;
    return [l, w * l > W ? 14 - a * l : W / 2 - (a + w / 2) * l, H / 2 - (b + h / 2) * l];
  }
  function vai(n: Nodo | undefined, subito = false) {
    cancelAnimationFrame(giro); giro = 0; resta = 0; vx = vy = 0; libera = false;
    fuoco = n;
    const [c, a, b] = inquadra(n);
    if (subito || quieto.matches) { k = c; x = a; y = b; mostra(); f.classList.remove('moto'); return; }
    // Si vola tenendo fermo il punto comune alle due viste.
    const k1 = k, x1 = x, y1 = y, t0 = performance.now(), dura = tra(320 + Math.abs(Math.log(c / k1)) * 170, 320, 720);
    const passo = (ora: number) => {
      const t = tra((ora - t0) / dura, 0, 1), e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      k = k1 * (c / k1) ** e;
      const g = Math.abs(c - k1) < 1e-3 ? e : (k - k1) / (c - k1);
      x = x1 + (a - x1) * g; y = y1 + (b - y1) * g;
      mostra(); muove();
      giro = t < 1 ? requestAnimationFrame(passo) : 0;
    };
    giro = requestAnimationFrame(passo);
  }
  function zoom(q: number, px = W / 2, py = H / 2) {
    const c = tra(k * q, kMin, kMax), r = c / k;
    x = px - (px - x) * r; y = py - (py - y) * r; k = c;
    mostra(); muove();
  }

  // ——— Rotella, dita, trascinamento ———
  let resta = 0, rx = 0, ry = 0, vx = 0, vy = 0;
  const ferma = () => { cancelAnimationFrame(giro); giro = 0; resta = 0; vx = vy = 0; libera = true; };
  const rotella = (e: WheelEvent) => {
    e.preventDefault();
    const box = scena.getBoundingClientRect(), d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode ? H : 1);
    if (giro && !resta) ferma();
    libera = true;
    if (D.lungo && !e.ctrlKey && !e.metaKey) { x -= e.deltaX * (e.deltaMode ? 16 : 1); y -= d; mostra(); return muove(); }
    if (e.shiftKey && !e.ctrlKey) { x -= e.deltaX || d; mostra(); return muove(); }
    rx = e.clientX - box.left; ry = e.clientY - box.top;
    resta += -tra(d, -160, 160) * (e.ctrlKey ? 0.011 : 0.0034);
    const passo = () => { const q = Math.abs(resta) < 0.004 ? resta : resta * 0.32; resta -= q; zoom(Math.exp(q), rx, ry); giro = resta ? requestAnimationFrame(passo) : 0; };
    if (!giro) giro = requestAnimationFrame(passo);
  };
  const dita = new Map<number, [number, number]>();
  let mosso = 0, distanza = 0, ultimo = 0;
  const giu = (e: PointerEvent) => { if (e.button) return; ferma(); if (!dita.size) mosso = 0; dita.set(e.pointerId, [e.clientX, e.clientY]); distanza = 0; };
  const sposta = (e: PointerEvent) => {
    const p = dita.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1];
    dita.set(e.pointerId, [e.clientX, e.clientY]);
    mosso += Math.hypot(dx, dy);
    if (mosso < 5) return;
    x += dx / dita.size; y += dy / dita.size;
    if (dita.size === 2) {
      const [a, b] = [...dita.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), box = scena.getBoundingClientRect();
      if (distanza) zoom(d / distanza, (a[0] + b[0]) / 2 - box.left, (a[1] + b[1]) / 2 - box.top);
      distanza = d; vx = vy = 0;
    } else { const q = Math.max(8, e.timeStamp - ultimo); vx = vx * 0.4 + (dx / q) * 9.6; vy = vy * 0.4 + (dy / q) * 9.6; }
    ultimo = e.timeStamp;
    mostra(); muove();
  };
  const su = (e: PointerEvent) => {
    if (!dita.delete(e.pointerId)) return;
    distanza = 0;
    if (dita.size || e.pointerType === 'mouse' || quieto.matches || e.timeStamp - ultimo > 60 || Math.hypot(vx, vy) < 2) return;
    const passo = () => { x += vx; y += vy; vx *= 0.95; vy *= 0.95; mostra(); muove(); giro = Math.hypot(vx, vy) > 0.3 ? requestAnimationFrame(passo) : 0; };
    giro = requestAnimationFrame(passo);
  };
  const clic = (e: MouseEvent) => {
    if (mosso >= 5 && e.detail) { e.preventDefault(); e.stopPropagation(); }
  };
  // Con la tastiera la mappa segue il nome su cui si è.
  const segui = (e: FocusEvent) => {
    const el = e.target as HTMLElement;
    if (!el.matches(':focus-visible')) return;
    const r = el.getBoundingClientRect(), s = scena.getBoundingClientRect();
    if (r.left >= s.left && r.right <= s.right && r.top >= s.top && r.bottom <= s.bottom) return;
    x += s.left + W / 2 - (r.left + r.right) / 2; y += s.top + H / 2 - (r.top + r.bottom) / 2; mostra();
  };
  const fermo = () => { scena.scrollTop = scena.scrollLeft = 0; };
  const niente = (e: Event) => e.preventDefault();
  scena.addEventListener('wheel', rotella, { passive: false }); scena.addEventListener('pointerdown', giu); scena.addEventListener('click', clic, true);
  scena.addEventListener('focusin', segui); scena.addEventListener('scroll', fermo); scena.addEventListener('dragstart', niente);
  addEventListener('pointermove', sposta); addEventListener('pointerup', su); addEventListener('pointercancel', su);

  function rifai() {
    W = scena.clientWidth; H = scena.clientHeight; tel = W < 700;
    f.replaceChildren();
    D = disegna({ f, W, H, tel });
    f.style.width = `${D.w}px`; f.style.height = `${D.h}px`;
    kMin = Math.min(D.massimo ?? 1, W / D.w, H / D.h); k0 = D.lungo ? 1 : tel && !D.massimo ? Math.min(1, W / D.w) : kMin;
    const S = [...D.posti.values()].flatMap((p) => p.s ?? []).sort((a, b) => a - b);
    leggo = S.length ? 14 / (CORPO * S[S.length >> 1]) : D.massimo ? 1 : 1.5;
    kMax = S.length ? Math.max(leggo * 1.5, 17 / (CORPO * S[0])) : 3;
    vai(fuoco, true);
  }
  const occhio = new ResizeObserver(() => { if (scena.clientWidth !== W || scena.clientHeight !== H) rifai(); });
  rifai(); occhio.observe(scena);
  return {
    vai, ingrandisci: (q) => { ferma(); zoom(q); }, scorri(dx, dy) { ferma(); x -= dx * W; y -= dy * H; mostra(); muove(); },
    ferma() {
      cancelAnimationFrame(giro); clearTimeout(attesa); occhio.disconnect();
      scena.removeEventListener('wheel', rotella); scena.removeEventListener('pointerdown', giu); scena.removeEventListener('click', clic, true);
      scena.removeEventListener('focusin', segui); scena.removeEventListener('scroll', fermo); scena.removeEventListener('dragstart', niente);
      removeEventListener('pointermove', sposta); removeEventListener('pointerup', su); removeEventListener('pointercancel', su);
    },
    prova: () => ({ k, k0, disegno: D }),
  };
}
