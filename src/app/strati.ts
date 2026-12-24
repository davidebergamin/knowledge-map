// Le tele su cui stanno i disegni dipinti. Mentre ci si muove l'immagine già pronta la sposta la scheda grafica;
// quella nuova si dipinge fuori dalla pagina (pennello.ts) e la sostituisce appena è pronta.
import { accendi } from './carattere';
import { piccolo } from './misure';
import { crea, intero } from './mondo';
import type { Basta, Ordine, Tema } from './pennello';
import { pittoreDi, scatta, type Colori, type Scatto, type Vivo } from './pittori';
import type { R4 } from './posa';

let aiuto: Promise<Worker | undefined> | undefined, coda: Promise<unknown> = Promise.resolve(), numero = 0;
const chiama = () => (aiuto ??= typeof OffscreenCanvas === 'undefined' ? Promise.resolve(undefined) : accendi(() => new Worker(new URL('./pennello.ts', import.meta.url), { type: 'module' })));
/** Un disegno da dipingere: si spiega una volta, poi si chiedono gli scatti. `fondo`: il disegno intero, dipinto prima di aprirlo. */
export interface Quadro { scatto(s: Scatto): Promise<ImageBitmap>; basta(): void; fondo?: { s: Scatto; im: Promise<ImageBitmap> } }
export function quadro(colori: Colori): Quadro {
  const id = ++numero;
  let detto = false, T: ReturnType<typeof pittoreDi> | undefined;
  const qui = async (s: Scatto) => { const c = document.createElement('canvas'); c.width = Math.round(s.W * s.dpr); c.height = Math.round(s.H * s.dpr); scatta((T ??= pittoreDi(colori)), c.getContext('2d')!, s); return createImageBitmap(c); };
  return {
    scatto(s) {
      const mio = coda.then(async () => {
        const w = await chiama();
        if (!w) return qui(s);
        if (!detto) { w.postMessage({ id, colori } satisfies Tema); detto = true; }
        return new Promise<ImageBitmap>((ok, no) => {
          w.onmessage = ({ data }: MessageEvent<ImageBitmap>) => ok(data);
          w.onerror = (e) => { aiuto = Promise.resolve(undefined); no(e); };
          w.postMessage({ id, s } satisfies Ordine);
        }).catch(() => qui(s));
      });
      coda = mio.catch(() => {});
      return mio;
    },
    basta() { coda.then(chiama).then((w) => { if (detto) w?.postMessage({ basta: id } satisfies Basta); }); },
  };
}
export const MASSIMO = 1.45;
/** Il disegno visto tutto intero, come appare appena si apre. */
export function vistaIntera([x0, y0, w, h]: R4, W: number, H: number): Scatto {
  const k = intero(w, h, W, H, piccolo(W, H), MASSIMO);
  return { k, X: (W - w * k) / 2 - x0 * k, Y: (H - h * k) / 2 - y0 * k, W, H, dpr: Math.min(2, devicePixelRatio || 1), fondo: true };
}
/** Dipinge un disegno prima di aprirlo, così quando compare è già completo. Ne resta pronto uno. */
let pronto: { chi: object; W: number; H: number; q: Quadro } | undefined;
export async function dipingiPrima(chi: object, colori: Colori, box: R4, W: number, H: number) {
  if (pronto?.chi === chi && pronto.W === W && pronto.H === H) return void (await pronto.q.fondo?.im);
  const q = quadro(colori), s = vistaIntera(box, W, H);
  pronto?.q.basta();
  pronto = { chi, W, H, q };
  q.fondo = { s, im: q.scatto(s) };
  await q.fondo.im;
}

/** Le due tele di un disegno: sotto quello intero, che resta sempre; sopra il pezzo che si guarda, dipinto alla sua misura. `chi`: i suoi conti. */
export function strati(f: HTMLElement, chi: object, colori: () => Colori, box: R4, W: number, H: number, vivo: () => Vivo | undefined = () => undefined) {
  const Q = pronto?.chi === chi && pronto.W === W && pronto.H === H ? pronto.q : quadro(colori()), [x0, y0] = box;
  if (pronto?.q === Q) pronto = undefined;
  interface Strato { e: HTMLCanvasElement; g: ImageBitmapRenderingContext; s?: Scatto }
  const strato = (): Strato => { const e = crea('canvas', '', '', f); return { e, g: e.getContext('bitmaprenderer')! }; };
  const fondo = strato(), cima = strato();
  f.prepend(fondo.e, cima.e);
  cima.e.hidden = true;
  const stendi = (q: Strato, s: Scatto, im: ImageBitmap) => {
    q.s = s; q.e.width = im.width; q.e.height = im.height; q.g.transferFromImageBitmap(im);
    Object.assign(q.e.style, { width: `${s.W}px`, height: `${s.H}px`, transform: `translate(${-s.X / s.k - x0}px,${-s.Y / s.k - y0}px) scale(${1 / s.k})` });
  };
  // ——— Quando si dipinge ———
  const base = vistaIntera(box, W, H);
  let k = base.k, x = 0, y = 0, attesa = 0, occupato = false, mosso = 0, chiuso = false;
  const uguale = (a?: Vivo, b?: Vivo) => a?.r === b?.r && a?.a === b?.a && a?.f === b?.f;
  /** Lo scatto che serve adesso, se serve. In movimento basta un'immagine un po' meno fitta ma più larga dello schermo, che duri di più. */
  function serve(): Scatto | undefined {
    const X_ = x - x0 * k, Y_ = y - y0 * k, v = vivo(), va = performance.now() - mosso < 110, s = cima.s;
    if (!v && Math.abs(k / base.k - 1) < 1e-3 && Math.hypot(X_ - base.X, Y_ - base.Y) < 0.6) { cima.e.hidden = true; cima.s = undefined; return undefined; }
    if (s && uguale(s.vivo, v)) {
      const r = k / s.k;
      // Dove cadono i bordi dell'immagine di adesso, sullo schermo.
      const a = X_ - s.X * r, b = Y_ - s.Y * r, copre = a <= 0.5 && b <= 0.5 && a + s.W * r >= W - 0.5 && b + s.H * r >= H - 0.5;
      if (copre && (va ? r < 1.25 && r > 0.8 : Math.abs(r - 1) < 1e-3 && s.dpr === base.dpr)) return undefined;
    }
    const m = va ? 0.25 : 0.1, mx = Math.round(W * m), my = Math.round(H * m);
    return { k, X: X_ + mx, Y: Y_ + my, W: W + 2 * mx, H: H + 2 * my, dpr: va ? Math.min(1.25, base.dpr) : base.dpr, vivo: v };
  }
  async function dipingi() {
    if (occupato || chiuso) return;
    occupato = true;
    try {
      if (!fondo.s) { const { s, im } = Q.fondo ?? { s: base, im: Q.scatto(base) }; Q.fondo = undefined; const i = await im; if (!chiuso) stendi(fondo, s, i); }
      for (let s; !chiuso && (s = serve()); ) {
        const im = await Q.scatto(s);
        // Se intanto il nome acceso è cambiato, l'immagine è già vecchia.
        if (!chiuso && uguale(s.vivo, vivo())) { stendi(cima, s, im); cima.e.hidden = false; } else im.close();
      }
    } finally { occupato = false; }
  }
  return {
    ridipingi() { dipingi(); },
    /** La carta si è mossa. */
    muovi(k_: number, x_: number, y_: number) {
      if (k_ !== k || x_ !== x || y_ !== y) { k = k_; x = x_; y = y_; mosso = performance.now(); clearTimeout(attesa); attesa = window.setTimeout(dipingi, 120); }
      dipingi();
    },
    smetti() { chiuso = true; clearTimeout(attesa); Q.basta(); },
  };
}
