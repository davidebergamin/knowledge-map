// La carta su cui stanno tutti i disegni: è grande quanto serve perché ci siano dentro tutti i nomi, e ci si avvicina come su una mappa.
// Da lontano si vede com'è fatto l'insieme; da vicino ogni nome si legge, lì dov'è.
import { antenati, type Nodo } from './nodi';

export type Riquadro = [x: number, y: number, w: number, h: number];
export interface Pezzi { f: HTMLElement; W: number; H: number; tel: boolean }
/** `tit`: il titolo, dove sta da lontano e sopra a cosa si mette da vicino. */
export interface Posto { q: Riquadro; s?: number; tit?: { e: HTMLElement; x: number; y: number; w: number; h: number; nx: number; ny: number; nw: number; aria: number; ox?: number } }
export interface Disegno {
  w: number; h: number;
  /** Dove sta ogni cosa a cui ci si può avvicinare, e quanto è rimpicciolito quello che contiene. */
  posti: Map<Nodo, Posto>;
  /** Da dove si comincia sul telefono, dove tutto intero sarebbe illeggibile. */
  avvio?: number;
}
export interface Vista { vai(n: Nodo | undefined, subito?: boolean, segna?: Nodo): void; ingrandisci(k: number): void; ferma(): void; prova(): { k: number; k0: number; disegno: Disegno } }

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

// ——— Quello che c'è dentro un argomento: i suoi rami con tutti i concetti ———
const CORPO = 13, RIGA = 17;
interface Blocco { n: string; k?: string; voci: { n: string; href?: string; lingua?: string; id?: string }[] }
const pulito = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** I rami uno accanto all'altro, in colonne di `righe` righe; quelli corti si impilano. `g`: quanto sono più grandi i nomi dei rami. */
function colonne(B: Blocco[], righe: number, g: number) {
  const pezzi: { b: Blocco; da: number; a: number; x: number; y: number; g: number }[] = [], bus: number[] = [];
  let x = 0, y = 0, largo = 0, alto = 0, minimo = 0;
  const avanti = () => { if (y) { x += largo + 16; y = 0; largo = 0; } };
  for (const b of B) {
    const gb = b.k || !b.voci.length ? 1 : g, testa = misura(b.n, CORPO * gb, 700) + 8;
    if (y && y + b.voci.length + gb > righe) avanti();
    if (!y) x = Math.max(x, minimo);
    // Un ramo troppo lungo continua nella colonna accanto, diviso in parti uguali.
    const posto = Math.max(1, Math.floor(righe - gb)), parti = Math.max(1, Math.ceil(b.voci.length / posto)), quante = Math.ceil(b.voci.length / parti);
    for (let n = 0; n < parti; n++) {
      if (n) avanti();
      const da = n * quante, a = Math.min(b.voci.length, da + quante);
      if (!y && !n) bus.push(x);
      if (!n) minimo = Math.max(minimo, x + testa + 14);
      pezzi.push({ b, da, a, x, y, g: gb });
      largo = Math.max(largo, !n && parti < 2 ? testa : 0, ...b.voci.slice(da, a).map((v) => misura(v.n, CORPO, 500) + 19));
      y += a - da + gb; alto = Math.max(alto, y);
    }
  }
  return { pezzi, bus, w: Math.max(x + largo, minimo - 14), h: alto * RIGA + 5 };
}

/** Riempie un riquadro con il ramo di `x`: i nomi dei rami si leggono già da lontano, i concetti sono più grandi che si può. */
export function riempi(x: Nodo, [l, t, w, h]: Riquadro, su: HTMLElement, prima: Blocco[] = []) {
  const B: Blocco[] = [...prima, ...x.f.map((r) => ({ n: r.n, k: r.grigio ? r.k : undefined, voci: r.f }))];
  if (!B.length || w < 8) return undefined;
  let C = colonne(B, 3, 1), s = 0, voto = 0, G = 1;
  for (const g of [1, 1.5, 2, 2.5, 3, 3.5, 4]) for (let r = 3; r < 40; r++) {
    const c = colonne(B, r, g), q = Math.min(w / c.w, h / c.h, 0.62), v = Math.min(9, CORPO * q * g) + CORPO * q * 1.3;
    if (v > voto) { voto = v; s = q; C = c; G = g; }
  }
  let fili = C.bus.length > 1 ? `M0 1H${C.bus.at(-1)}` : '', nomi = '';
  for (const { b, da, a, x: X, y, g } of C.pezzi) {
    const Y = y * RIGA + 5, T = Y + g * RIGA, grigio = b.k ? `;--k:${b.k}` : '';
    fili += da ? `M${X - 10} ${T - 8}H${X + 7}q4 0 4 4v4` : `M${X} ${y ? Y - RIGA / 2 : 1}V${T - 12}q0 4 4 4h2`;
    if (!da) nomi += `<b style="left:${X + 8}px;top:${Y}px;font-size:${CORPO * g}px;line-height:${RIGA * g}px;--m:${1 / g}${grigio}">${pulito(b.n)}</b>`;
    if (a > da) fili += `M${X + 11} ${T - 1}V${T + (a - da) * RIGA - 8}`;
    for (let i = da; i < a; i++) {
      const v = b.voci[i], yy = T + (i - da) * RIGA, tag = v.href ? 'a' : 'span';
      fili += `M${X + 11} ${yy + 9}h5`;
      nomi += `<${tag}${v.href ? ` href="${pulito(v.href)}" tabindex="-1"${v.lingua ? ` target="_blank" rel="noopener" hreflang="${v.lingua}"` : ''}` : ''} data-v="${pulito(v.id ?? '')}" style="left:${X + 18}px;top:${yy}px${grigio}">${pulito(v.n)}</${tag}>`;
    }
  }
  const e = crea('div', 'dentro', '', su, `left:${l}px;top:${t + (h - C.h * s) / 2}px;width:${C.w}px;height:${C.h}px;transform:scale(${s})`);
  e.innerHTML = `<svg width="${C.w}" height="${C.h}" aria-hidden="true"><path d="${fili}"/></svg>${nomi}`;
  return { s, w: C.w * s, h: C.h * s, e, g: G };
}

// ——— La camera ———
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
export function mondo(scena: HTMLElement, classe: string, disegna: (p: Pezzi) => Disegno, quando: (n: Nodo | undefined) => void): Vista {
  scena.replaceChildren();
  const f = crea('div', `mondo ${classe}`, '', scena);
  let W = 0, H = 0, tel = false, D!: Disegno, k = 1, x = 0, y = 0, k0 = 1, kMin = 1, kMax = 8, leggo = 4;
  let fuoco: Nodo | undefined, segnato: Nodo | undefined, giro = 0, attesa = 0;

  function limita() {
    k = tra(k, kMin, kMax);
    const w = D.w * k, h = D.h * k, m = k > k0 * 1.2 ? 40 : 0;
    x = w <= W ? (W - w) / 2 : tra(x, W - w - m, m);
    y = h <= H ? (H - h) / 2 : tra(y, H - h - m, m);
  }
  function mostra() {
    limita();
    f.style.transform = `translate(${x}px,${y}px) scale(${k})`;
    // I titoli crescono meno del resto: da vicino contano i nomi che hanno dentro.
    const t = Math.min(1, 1.75 / k);
    f.style.setProperty('--t', String(t)); f.style.setProperty('--r', String(Math.min(1, 1.5 / k))); f.style.setProperty('--f', String(Math.max(1, k) ** -0.75));
    f.classList.toggle('vicino', k >= leggo * 0.55);
    titoli(t);
  }
  /** Avvicinandosi ogni titolo si mette sopra a quello che contiene, e ci resta anche se il suo posto è uscito dallo schermo. */
  let spostati = false;
  function titoli(t: number) {
    const b = tra((k - 1.75) / Math.max(0.5, leggo * 0.5 - 1.75), 0, 1), e = b * b * (3 - 2 * b);
    if (!e && !spostati) return;
    spostati = e > 0;
    const sx = -x / k + 10 / k;
    for (const { tit: T } of D.posti.values()) {
      if (!T) continue;
      if (!e) { T.e.style.transform = ''; continue; }
      const c = Math.min(t, 1 + (T.aria / T.h - 1) * e), nx = Math.max(T.nx, Math.min(sx - (T.ox ?? 0), T.nx + T.nw - T.w * c));
      T.e.style.transform = `translate(${(nx - T.x) * e}px,${(T.ny - T.h * c - T.y) * e}px) scale(${c})`;
    }
  }
  const muove = () => { f.classList.add('moto'); clearTimeout(attesa); attesa = window.setTimeout(posa, 170); };
  /** Il movimento è finito: il disegno torna nitido e si dice su che ramo siamo. */
  function posa() {
    f.classList.remove('moto');
    if (giro) return muove();
    const n = qui();
    if (n !== fuoco && libera) { fuoco = n; quando(n); accendi(); }
  }
  let libera = false;
  function qui(): Nodo | undefined {
    if (k < k0 * 1.5) return undefined;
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
  function accendi() {
    f.querySelectorAll('.via, .segnato').forEach((e) => e.classList.remove('via', 'segnato'));
    f.querySelectorAll('.dentro a[tabindex="0"]').forEach((e) => e.setAttribute('tabindex', '-1'));
    for (const n of antenati(fuoco)) f.querySelectorAll(`[data-n="${n.d}-${CSS.escape(n.id)}"]`).forEach((e) => { e.classList.add('via'); if (n.d === 2) e.querySelectorAll('.dentro a').forEach((a) => a.setAttribute('tabindex', '0')); });
    if (segnato && fuoco) f.querySelector(`[data-n="2-${CSS.escape(fuoco.id)}"] [data-v="${CSS.escape(segnato.id)}"]`)?.classList.add('segnato');
  }

  /** Dove mettersi per vedere bene una cosa. */
  function inquadra(n?: Nodo): [number, number, number] {
    const p = n && D.posti.get(n);
    if (!p) return D.avvio !== undefined && tel ? [1, Math.min(0, W - D.w), 0] : [k0, (W - D.w * k0) / 2, tel ? 0 : (H - D.h * k0) / 2];
    const [a, b, w, h] = p.q, c = tra(Math.min((W * 0.94) / w, (H * 0.92) / h, p.s ? 15.5 / (CORPO * p.s) : Infinity), kMin, kMax);
    // Sul telefono conta leggere: se non ci sta in larghezza si parte dall'inizio.
    const l = tel && p.s ? tra(12 / (CORPO * p.s), c, kMax) : c;
    return [l, w * l > W ? 14 - a * l : W / 2 - (a + w / 2) * l, H / 2 - (b + h / 2) * l];
  }
  function vai(n: Nodo | undefined, subito = false, segna?: Nodo) {
    cancelAnimationFrame(giro); giro = 0; resta = 0; vx = vy = 0; libera = false;
    fuoco = n; segnato = segna; accendi();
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
    if (mosso >= 5 && e.detail) { e.preventDefault(); e.stopPropagation(); return; }
    // Da lontano si tocca l'argomento, non i nomi minuscoli che ha dentro.
    const d = (e.target as HTMLElement).closest('.dentro');
    if (d && !(e.target as HTMLElement).closest('a')) d.parentElement!.querySelector<HTMLElement>('.titolo')?.click();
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
    f.replaceChildren(); spostati = false;
    D = disegna({ f, W, H, tel });
    f.style.width = `${D.w}px`; f.style.height = `${D.h}px`;
    kMin = Math.min(1, W / D.w, H / D.h); k0 = tel ? Math.min(1, W / D.w) : kMin;
    const S = [...D.posti.values()].flatMap((p) => p.s ?? []).sort((a, b) => a - b);
    leggo = S.length ? 14 / (CORPO * S[S.length >> 1]) : 1.5;
    kMax = S.length ? Math.max(leggo * 1.5, 17 / (CORPO * S[0])) : 3;
    vai(fuoco, true, segnato);
  }
  const occhio = new ResizeObserver(() => { if (scena.clientWidth !== W || scena.clientHeight !== H) rifai(); });
  rifai(); occhio.observe(scena);
  return {
    vai, ingrandisci: (q) => { ferma(); zoom(q); },
    ferma() {
      cancelAnimationFrame(giro); clearTimeout(attesa); occhio.disconnect();
      scena.removeEventListener('wheel', rotella); scena.removeEventListener('pointerdown', giu); scena.removeEventListener('click', clic, true);
      scena.removeEventListener('focusin', segui); scena.removeEventListener('scroll', fermo); scena.removeEventListener('dragstart', niente);
      removeEventListener('pointermove', sposta); removeEventListener('pointerup', su); removeEventListener('pointercancel', su);
    },
    prova: () => ({ k, k0, disegno: D }),
  };
}
