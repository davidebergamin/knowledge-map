// La carta su cui stanno tutti i disegni: è grande quanto serve perché ci siano dentro tutti i nomi, e ci si avvicina come su una mappa.
// Da lontano si vede com'è fatto l'insieme; da vicino ogni nome si legge, lì dov'è.
import { misura, piccolo, tra } from './misure';
import type { Nodo } from './nodi';

export type Riquadro = [x: number, y: number, w: number, h: number];
export interface Pezzi { f: HTMLElement; W: number; H: number; tel: boolean }
export interface Posto { q: Riquadro; s?: number }
export interface Disegno {
  w: number; h: number;
  /** Dove sta ogni cosa a cui ci si può avvicinare, e quanto è rimpicciolito quello che contiene. */
  posti: Map<Nodo, Posto>;
  /** Quanto si può ingrandire un disegno piccolo per riempire lo schermo. */
  massimo?: number;
  /** I nomi dipinti, con dove stanno: `e` ne fa un elemento quando serve. `v`: è un concetto. */
  nomi?: { q: Riquadro; v: boolean; link: boolean; e(): HTMLElement }[];
  /** Il corpo dei rami minori, se sono dipinti. */
  rm?: number;
  /** Solo per i disegni su una tela: seguono ogni movimento, e sanno loro che nome c'è in un punto. */
  dipingi?(k: number, x: number, y: number): void;
  sotto?(x: number, y: number, k: number, minuto: boolean): HTMLElement | undefined;
  accendi?(e?: HTMLElement): void;
}
export interface Vista { vai(n: Nodo | undefined, subito?: boolean, segna?: Nodo): void; ingrandisci(k: number): void; scorri(dx: number, dy: number): void; ferma(): void; prova(): { k: number; k0: number; disegno: Disegno } }

export const crea = <K extends keyof HTMLElementTagNameMap>(tag: K, classe = '', testo = '', su?: Element, stile = '') => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (testo) e.textContent = testo;
  if (stile) e.style.cssText = stile;
  su?.append(e);
  return e;
};
export { misura, piccolo, tra };

/** Quanto è piccolo un disegno `w` per `h` quando si vede tutto intero. */
export const intero = (w: number, h: number, W: number, H: number, tel: boolean, massimo = 1) => { const m = tel ? 12 : 0; return Math.min(massimo, (W - m) / w, (H - m) / h); };

/** Il corpo dei nomi più piccoli, prima di ingrandire o rimpicciolire. */
const CORPO = 13;

// ——— I nomi grandi, sul telefono ———
/** Un nome che da lontano si allarga quel tanto che serve per leggerlo, e da vicino non diventa enorme. */
interface Elastico { e: HTMLElement; x: number; y: number; w: number; h: number; tipo: number; corpo: number; meta: number; tetto: number; minimo: number; massimo: number; dx: number; dy: number; ora: number }
const grande = (q: Elastico, k: number) => Math.min(q.massimo, Math.max(q.minimo, q.meta / k, Math.min(q.corpo, q.tetto / k)) / q.corpo);
/** Quanto si può allargare ogni nome, visto tutto intero, senza toccarne un altro: al più si scosta di poco. Copre solo i suoi concetti, che da lì sono puntini. */
function allarga(f: HTMLElement, D: Disegno, k: number): Elastico[] {
  const n = (v: string) => parseFloat(v) || 0, rm = n(f.querySelector<HTMLElement>('.rm')?.style.fontSize ?? '') || D.rm || CORPO, aria = 2.5 / k;
  const V = [...f.querySelectorAll<HTMLElement>('.radice, .nodo, .livello')].map((e): Elastico => {
    const s = e.style, w = n(s.width), h = n(s.height), corpo = n(s.fontSize), tipo = ['radice', 'livello', 'l1', 'l2'].findIndex((c) => e.classList.contains(c)), angolo = tipo === 1;
    const [meta, tetto, minimo] = [[0, (Math.min(D.w, D.h) * k * 0.45 * corpo) / w, 0], [14, 24, 0], [11.5, 25, rm * 1.15], [8, 20, rm * 1.15]][tipo];
    return { e, x: n(s.left) + (angolo ? w / 2 : 0), y: n(s.top) + (angolo ? h / 2 : 0), w, h, tipo, corpo, meta, tetto, minimo, massimo: 1, dx: 0, dy: 0, ora: 1 };
  });
  // Di quanto si toccano due nomi, in largo e in alto.
  const largo = (a: Elastico, b: Elastico) => (a.w * a.massimo + b.w * b.massimo) / 2 + aria - Math.abs(a.x + a.dx - b.x - b.dx), alto = (a: Elastico, b: Elastico) => (a.h * a.massimo + b.h * b.massimo) / 2 + aria - Math.abs(a.y + a.dy - b.y - b.dy);
  const urta = (a: Elastico, B: Elastico[]) => Math.abs(a.x - D.w / 2) + (a.w * a.massimo) / 2 > D.w / 2 || Math.abs(a.y - D.h / 2) + (a.h * a.massimo) / 2 > D.h / 2 || B.some((b) => b !== a && largo(a, b) > 0 && alto(a, b) > 0);
  const cresci = (A: Elastico[], B: Elastico[]) => {
    for (let vivi = A; vivi.length; ) vivi = vivi.filter((a) => {
      const prima = a.massimo;
      if (a.corpo * prima * k >= a.meta) return false;
      a.massimo = prima * 1.04;
      if (!urta(a, B)) return true;
      a.massimo = prima;
      return false;
    });
  };
  const capi = V.filter((v) => v.tipo < 3), altri = V.filter((v) => v.tipo === 3);
  if (rm * k >= 4) {
    // Qui si leggono anche i rami minori: niente li può coprire.
    const minori = [...f.querySelectorAll<HTMLElement>('.rm')].map((e): Elastico => { const w = e.offsetWidth, h = e.offsetHeight; return { ...V[0], e, x: n(e.style.left) + w / 2, y: n(e.style.top) + h / 2, w, h, massimo: 1 }; });
    for (const { v, q: [x, y, w, h] } of D.nomi ?? []) if (!v) minori.push({ ...V[0], x: x + w / 2, y: y + h / 2, w, h, massimo: 1 });
    cresci(capi.filter((a) => a.tipo), [...V, ...minori]);
    return V;
  }
  cresci(capi, V);
  // Gli argomenti partono tutti alla stessa misura e si fanno posto spingendosi; chi non ce la fa rimpicciolisce.
  for (const a of altri) a.massimo = Math.max(1, a.meta / k / a.corpo);
  for (let giro = 0; giro < 260; giro++) {
    let ok = true;
    for (const a of altri) {
      a.dx *= 0.98; a.dy *= 0.98;
      for (const b of V) {
        if (a === b) continue;
        const l = largo(a, b), h = alto(a, b);
        if (l <= 0 || h <= 0) continue;
        ok = false;
        const q = b.tipo < 3 ? 1 : 0.5, sx = a.x + a.dx < b.x + b.dx ? -1 : 1, sy = a.y + a.dy < b.y + b.dy ? -1 : 1;
        if (l < h) { a.dx += sx * l * q; if (q < 1) b.dx -= sx * l * q; } else { a.dy += sy * h * q; if (q < 1) b.dy -= sy * h * q; }
        if (giro > 60 && giro % 10 === 0) for (const c of q < 1 ? [a, b] : [a]) c.massimo = Math.max(1, c.massimo * 0.97);
      }
      // Il filo deve arrivare sempre sotto al nome, e il nome deve restare nel disegno.
      const mx = (a.w * a.massimo) / 2, my = (a.h * a.massimo) / 2;
      a.dx = tra(tra(a.dx, -mx * 0.8, mx * 0.8), mx - a.x, D.w - mx - a.x); a.dy = tra(tra(a.dy, -my * 0.9, my * 0.9), my - a.y, D.h - my - a.y);
    }
    if (ok) return V;
  }
  // Chi si tocca ancora torna al suo posto, dove c'è spazio di sicuro, e cresce quanto può.
  const incerti = altri.filter((a) => V.some((b) => b !== a && largo(a, b) > 0 && alto(a, b) > 0));
  for (const a of incerti) { a.massimo = 1; a.dx = a.dy = 0; }
  for (const a of altri) if (!incerti.includes(a) && V.some((b) => b !== a && largo(a, b) > 0 && alto(a, b) > 0)) { a.massimo = 1; a.dx = a.dy = 0; incerti.push(a); }
  cresci(incerti, V);
  return V;
}

// ——— La camera ———
let aperto = 0;
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
export function mondo(scena: HTMLElement, classe: string, disegna: (p: Pezzi) => Disegno, quando: (n: Nodo | undefined) => void): Vista {
  scena.querySelectorAll('.mondo:not(.va)').forEach((e) => e.remove());
  const f = crea('div', `mondo ${classe}`, '', scena);
  let W = 0, H = 0, tel = false, D!: Disegno, k = 1, x = 0, y = 0, k0 = 1, kMin = 1, kMax = 8, leggo = 4;
  let fuoco: Nodo | undefined, giro = 0, attesa = 0, elastici: Elastico[] = [], kFili = 1e-9, vie: SVGElement | null = null;

  function limita() {
    k = tra(k, kMin, kMax);
    const w = D.w * k, h = D.h * k, m = k > k0 * 1.2 ? 40 : 0;
    x = w <= W ? (W - w) / 2 : tra(x, W - w - m, m);
    y = h <= H ? (H - h) / 2 : tra(y, H - h - m, m);
  }
  function mostra() {
    limita();
    f.style.transform = `translate(${x}px,${y}px) scale(${k})`;
    D.dipingi?.(k, x, y);
    // I fili cambiano spessore a scatti, come i nomi: ridisegnarli a ogni fotogramma sarebbe lento.
    if (Math.max(k / kFili, kFili / k) > 1.15) sfila();
    if (elastici.length) stira(1.15);
  }
  /** Lo spessore si scrive solo sul gruppo dei fili: sulla carta intera il browser ricalcolerebbe migliaia di nomi. */
  const sfila = () => { kFili = k; vie?.style.setProperty('--f', String(Math.min(1, (k0 / k) ** 0.75))); };
  /** I nomi grandi seguono lo zoom: a scatti mentre ci si muove, giusti quando ci si ferma. */
  function stira(scatto = 1) {
    for (const q of elastici) {
      const v = grande(q, k);
      if (Math.max(v / q.ora, q.ora / v) <= scatto) continue;
      q.e.style.scale = (q.ora = v).toFixed(3);
      if (q.dx || q.dy) { const t = q.massimo > 1 ? tra((v - 1) / (q.massimo - 1), 0, 1) : 0; q.e.style.translate = `calc(-50% + ${(q.dx * t).toFixed(1)}px) calc(-50% + ${(q.dy * t).toFixed(1)}px)`; }
    }
  }
  const muove = () => { segnala(); f.classList.add('moto'); clearTimeout(attesa); attesa = window.setTimeout(posa, 170); };
  /** Il movimento è finito: il disegno torna nitido e si dice su che ramo siamo. */
  function posa() {
    f.classList.remove('moto');
    if (giro || dita.size) return muove();
    stira();
    if (kFili !== k) sfila();
    const n = qui();
    if (n !== fuoco && libera) { fuoco = n; quando(n); }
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
  /** Dove mettersi per vedere bene una cosa. */
  function inquadra(n?: Nodo): [number, number, number] {
    const p = n && D.posti.get(n);
    // Quello che si apre si vede sempre tutto intero, al centro.
    if (!p) return [k0, (W - D.w * k0) / 2, (H - D.h * k0) / 2];
    const [a, b, w, h] = p.q, c = tra(Math.min((W * 0.94) / w, (H * 0.92) / h, p.s ? 15.5 / (CORPO * p.s) : Infinity), kMin, kMax);
    return [c, W / 2 - (a + w / 2) * c, H / 2 - (b + h / 2) * c];
  }
  function vai(n: Nodo | undefined, subito = false) {
    cancelAnimationFrame(giro); giro = 0; resta = 0; vx = vy = vk = 0; libera = false;
    fuoco = n;
    vola(inquadra(n), subito);
  }
  function vola([c, a, b]: [number, number, number], subito = false) {
    if (subito || quieto.matches) { k = c; x = a; y = b; mostra(); stira(); f.classList.remove('moto'); return; }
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
  let resta = 0, rx = 0, ry = 0, vx = 0, vy = 0, vk = 0;
  const ferma = () => { cancelAnimationFrame(giro); giro = 0; resta = 0; vx = vy = vk = 0; libera = true; };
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
  let mosso = 0, soglia = 5, dito = false, parte = [0, 0], fermato = false, presa: [number, number, number] | undefined, quadro = 0, ultimo = 0, stacco = 0;
  /** Il punto in mezzo alle dita e quanto sono lontane. */
  const mano = (): [number, number, number] => { const [a, b] = [...dita.values()]; return b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(a[0] - b[0], a[1] - b[1])] : [a[0], a[1], 0]; };
  const giu = (e: PointerEvent) => {
    if (e.button) return;
    const andava = !!giro;
    ferma();
    // Il primo tocco su una mappa che scorre la ferma e basta.
    if (!dita.size) { mosso = 0; dito = e.pointerType !== 'mouse'; soglia = dito ? 9 : 5; parte = [e.clientX, e.clientY]; fermato = dito && andava; } else mosso = soglia;
    dita.set(e.pointerId, [e.clientX, e.clientY]); presa = mano(); ultimo = e.timeStamp;
  };
  /** Una volta per fotogramma la carta va dove sono andate le dita. */
  const segue = () => {
    quadro = 0;
    if (!dita.size || !presa) return;
    const [mx, my, d] = mano(), [px, py, pd] = presa, ora = performance.now(), q = Math.max(4, ora - ultimo), box = scena.getBoundingClientRect(), m = Math.min(1, q / 40);
    presa = [mx, my, d]; ultimo = ora;
    x += mx - px; y += my - py;
    vx += ((mx - px) / q - vx) * m; vy += ((my - py) / q - vy) * m;
    if (d && pd) { vk += (Math.log(d / pd) / q - vk) * m; rx = mx - box.left; ry = my - box.top; zoom(d / pd, rx, ry); } else { mostra(); muove(); }
  };
  const sposta = (e: PointerEvent) => {
    const p = dita.get(e.pointerId);
    if (!p) return;
    mosso = dito ? Math.max(mosso, Math.hypot(e.clientX - parte[0], e.clientY - parte[1])) : mosso + Math.hypot(e.clientX - p[0], e.clientY - p[1]);
    dita.set(e.pointerId, [e.clientX, e.clientY]);
    if (mosso < soglia) { presa = mano(); return; }
    quadro ||= requestAnimationFrame(segue);
  };
  const su = (e: PointerEvent) => {
    if (!dita.has(e.pointerId)) return;
    if (quadro) { cancelAnimationFrame(quadro); segue(); }
    dita.delete(e.pointerId);
    const ora = performance.now();
    if (dita.size) { presa = mano(); stacco = ora; vx = vy = 0; return; }
    // Lo zoom va avanti da solo solo se le due dita si sono alzate insieme.
    if (ora - stacco > 90) vk = 0;
    if (!dito || quieto.matches || mosso < soglia || ora - ultimo > 70 || (Math.hypot(vx, vy) < 0.12 && Math.abs(vk) < 0.0006)) { vx = vy = vk = 0; return; }
    let prima = ora;
    const passo = (t: number) => {
      const q = tra(t - prima, 0, 40), giu_ = Math.exp(-q / 320), fine = Math.exp(-q / 140);
      prima = t; x += vx * q; y += vy * q; vx *= giu_; vy *= giu_;
      if (vk) { zoom(Math.exp(vk * q), rx, ry); vk = Math.abs(vk) > 0.0002 ? vk * fine : 0; } else { mostra(); muove(); }
      giro = Math.hypot(vx, vy) > 0.02 || vk ? requestAnimationFrame(passo) : 0;
    };
    giro = requestAnimationFrame(passo);
  };
  const clic = (e: MouseEvent) => {
    if (!e.detail) return;
    if (mosso >= soglia || fermato) { e.preventDefault(); e.stopPropagation(); } else if (dito) tocco(e);
    else {
      const n = nomeSotto(e);
      if (!n || n.contains(e.target as Element)) return;
      e.preventDefault(); e.stopPropagation();
      n.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: e.metaKey, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey }));
    }
  };
  // ——— Il nome sotto al cursore ———
  const NOMI = 'a.nodo, a.rm, a.v, .passo .rm', CELLA = 90;
  /** Dove sta ogni nome, a caselle: da lontano i nomi sono più piccoli del cursore, e si prende il più vicino. */
  let caselle: Map<string, [() => HTMLElement, number, number, number, number][]> | undefined, sotto: HTMLElement | undefined;
  function indice() {
    const m: NonNullable<typeof caselle> = new Map();
    const metti = (q: [() => HTMLElement, number, number, number, number]) => { for (let i = Math.floor(q[1] / CELLA); i <= q[3] / CELLA; i++) for (let j = Math.floor(q[2] / CELLA); j <= q[4] / CELLA; j++) { const c = `${i},${j}`; (m.get(c) ?? m.set(c, []).get(c)!).push(q); } };
    for (const e of f.querySelectorAll<HTMLElement>(NOMI)) {
      if (e.classList.contains('eco')) continue;
      const w = e.offsetWidth, h = e.offsetHeight, m = e.classList.contains('nodo') ? 0.5 : 0, a = e.offsetLeft - w * m, b = e.offsetTop - h * m;
      metti([() => e, a, b, a + w, b + h]);
    }
    for (const { q: [a, b, w, h], link, e } of D.nomi ?? []) if (link) metti([e, a, b, a + w, b + h]);
    return m;
  }
  function nomeSotto(e: MouseEvent): HTMLElement | undefined {
    if (D.sotto) { const b = scena.getBoundingClientRect(); return D.sotto((e.clientX - b.left - x) / k, (e.clientY - b.top - y) / k, k, true); }
    const proprio = (e.target as HTMLElement).closest<HTMLElement>(`${NOMI}, .radice`);
    if (proprio) return proprio;
    caselle ??= indice();
    const box = scena.getBoundingClientRect(), cx = (e.clientX - box.left - x) / k, cy = (e.clientY - box.top - y) / k, giro_ = Math.min(CELLA * 2, (CORPO * k < 8 ? 14 : 7) / k);
    let meglio: (() => HTMLElement) | undefined, d = giro_;
    for (let i = Math.floor((cx - giro_) / CELLA); i <= (cx + giro_) / CELLA; i++) for (let j = Math.floor((cy - giro_) / CELLA); j <= (cy + giro_) / CELLA; j++)
      for (const [n, a, b, c, g] of caselle.get(`${i},${j}`) ?? []) { const v = Math.hypot(Math.max(a - cx, 0, cx - c), Math.max(b - cy, 0, cy - g)); if (v < d) { d = v; meglio = n; } }
    return meglio?.();
  }
  function segnala(e?: HTMLElement) {
    if (e === sotto) return;
    sotto?.classList.remove('sotto');
    sotto = e;
    if (e) { e.style.setProperty('--z', `${(1 / k).toFixed(3)}px`); e.classList.add('sotto'); }
    scena.classList.toggle('su-un-nome', !!e);
    D?.accendi?.(e);
    scena.dispatchEvent(new CustomEvent('sopra', { detail: e }));
  }
  let guarda = 0;
  const passa = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.buttons || f.classList.contains('moto')) return;
    cancelAnimationFrame(guarda);
    guarda = requestAnimationFrame(() => { const n = nomeSotto(e); segnala(n?.classList.contains('radice') ? undefined : n); });
  };
  const lascia = () => { cancelAnimationFrame(guarda); segnala(); };
  /** Un dito è largo 44 pixel: apre il nome più vicino, anche se non lo prende in pieno. Due tocchi dove non c'è un nome avvicinano. */
  let sospeso = 0, dove = [0, 0];
  const apri = (e?: HTMLElement | null) => { if (e && e.dispatchEvent(new CustomEvent('toccato', { bubbles: true, cancelable: true }))) { e.click(); aperto = performance.now(); } };
  function tocco(e: MouseEvent) {
    e.preventDefault(); e.stopPropagation();
    // Il secondo tocco di chi ne fa due su un nome non deve aprire qualcosa anche nel disegno nuovo.
    if (performance.now() - aperto < 350) return;
    const box = scena.getBoundingClientRect(), px = e.clientX, py = e.clientY, leggibile = CORPO * k >= 5;
    if (sospeso && Math.hypot(px - dove[0], py - dove[1]) < 40) {
      clearTimeout(sospeso); sospeso = 0;
      const c = k > kMax * 0.8 ? k0 : Math.min(kMax, k * 2.6), r = c / k, a = px - box.left, b = py - box.top;
      libera = true;
      return vola(c === k0 ? inquadra() : [c, a - (a - x) * r, b - (b - y) * r]);
    }
    clearTimeout(sospeso); sospeso = 0;
    let meglio = D.sotto?.((px - box.left - x) / k, (py - box.top - y) / k, k, leggibile), vicino = 22;
    if (!D.sotto) for (const n of f.querySelectorAll<HTMLElement>(leggibile ? 'a.nodo, a.rm, a.v, .passo .rm' : 'a.nodo, a.rm')) {
      const r = n.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - px, 0, px - r.right), Math.max(r.top - py, 0, py - r.bottom));
      if (d < vicino) { vicino = d; meglio = n; }
    }
    const tx = (px - box.left - x) / k, ty = (py - box.top - y) / k;
    let dipinto: (() => HTMLElement) | undefined;
    for (const { q: [a, b, w, h], v, link, e: fa } of D.nomi ?? []) if (link && (leggibile || !v)) { const d = Math.hypot(Math.max(a - tx, 0, tx - a - w), Math.max(b - ty, 0, ty - b - h)) * k; if (d < vicino) { vicino = d; dipinto = fa; } }
    if (dipinto) meglio = dipinto();
    if (meglio) return apri(meglio);
    // Tra i concetti ancora illeggibili: si apre l'argomento a cui appartengono, se non arriva un secondo tocco.
    const cx = (px - box.left - x) / k, cy = (py - box.top - y) / k;
    let suo: Nodo | undefined, area = Infinity;
    if (CORPO * k < 7) for (const [n, { q: [a, b, w, h] }] of D.posti) if (cx > a && cx < a + w && cy > b && cy < b + h && w * h < area) { area = w * h; suo = n; }
    dove = [px, py];
    sospeso = window.setTimeout(() => { sospeso = 0; if (suo) apri(f.querySelector<HTMLElement>(`.nodo[data-n="${CSS.escape(`${suo.d}-${suo.id}`)}"]`)); }, 270);
  }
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
  scena.addEventListener('pointermove', passa); scena.addEventListener('pointerleave', lascia);
  addEventListener('pointermove', sposta); addEventListener('pointerup', su); addEventListener('pointercancel', su);

  /** Quanto è piccolo il disegno quando si vede intero. */
  const misure = () => { k0 = kMin = intero(D.w, D.h, W, H, tel, D.massimo); };
  function rifai() {
    W = scena.clientWidth; H = scena.clientHeight; tel = piccolo(W, H);
    f.replaceChildren(); caselle = undefined; segnala();
    D = disegna({ f, W, H, tel });
    f.style.width = `${D.w}px`; f.style.height = `${D.h}px`;
    vie = f.querySelector('.vie'); kFili = 1e-9;
    misure();
    elastici = tel && !D.sotto ? allarga(f, D, k0) : [];
    const S = [...D.posti.values()].flatMap((p) => p.s ?? []).sort((a, b) => a - b);
    leggo = S.length ? 14 / (CORPO * S[S.length >> 1]) : D.massimo ? 1 : 1.5;
    kMax = S.length ? Math.max(leggo * 1.5, 17 / (CORPO * S[0])) : 3;
    vai(fuoco, true);
  }
  /** Se è solo la barra del browser che va e viene, il disegno resta quello e si riadatta. */
  function cambia() {
    const w = scena.clientWidth, h = scena.clientHeight;
    if (w === W && h === H) return;
    if (!tel || w !== W || Math.abs(h - H) > 130 || !piccolo(w, h)) return rifai();
    const intero = Math.abs(k / k0 - 1) < 0.02;
    y += (h - H) / 2; H = h; misure();
    if (intero && !dita.size) vai(fuoco, true); else mostra();
  }
  const occhio = new ResizeObserver(cambia);
  rifai(); occhio.observe(scena);
  return {
    vai, ingrandisci: (q) => { ferma(); zoom(q); }, scorri(dx, dy) { ferma(); x -= dx * W; y -= dy * H; mostra(); muove(); },
    ferma() {
      cancelAnimationFrame(giro); cancelAnimationFrame(quadro); clearTimeout(attesa); clearTimeout(sospeso); occhio.disconnect();
      scena.removeEventListener('wheel', rotella); scena.removeEventListener('pointerdown', giu); scena.removeEventListener('click', clic, true);
      scena.removeEventListener('focusin', segui); scena.removeEventListener('scroll', fermo); scena.removeEventListener('dragstart', niente);
      scena.removeEventListener('pointermove', passa); scena.removeEventListener('pointerleave', lascia); lascia();
      removeEventListener('pointermove', sposta); removeEventListener('pointerup', su); removeEventListener('pointercancel', su);
    },
    prova: () => ({ k, k0, disegno: D }),
  };
}
