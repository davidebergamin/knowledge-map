// Quello che «Da dove inizio» e «Nel tempo» hanno in comune: un foglio che scorre, dei nomi da toccare e la scheda di fianco.
import type { Nodo } from './nodi';

export interface Vista { scegli(i: number | undefined): void; ferma(): void }
export interface Pezzi { scorri: HTMLElement; foglio: HTMLElement; W: number; H: number; stretto: boolean }

const penna = document.createElement('canvas').getContext('2d')!;
export const misura = (s: string, corpo: number, peso = 600) => { penna.font = `${peso} ${corpo}px 'Gabarito Variable', system-ui, sans-serif`; return penna.measureText(s).width; };
export const crea = <K extends keyof HTMLElementTagNameMap>(tag: K, classe = '', testo = '', su?: Element, stile = '') => {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (testo) e.textContent = testo;
  if (stile) e.style.cssText = stile;
  su?.append(e);
  return e;
};

/** Quanto posto prende la scheda aperta. */
export const SCHEDA = 420;

/** Prepara il foglio, lo ridisegna quando cambia la finestra e gli fa posto quando si apre la scheda. */
export function foglio(scena: HTMLElement, classe: string, disegna: (p: Pezzi) => { altezza: number; largo?: number; posto(i: number): [number, number] | undefined }, scelto: () => number | undefined) {
  scena.replaceChildren();
  const scorri = crea('div', `scorri ${classe}`, '', scena), telo = crea('div', 'telo', '', scorri), f = crea('div', 'foglio', '', telo);
  let W = 0, H = 0, misure = { altezza: 0, largo: 0 }, posto: (i: number) => [number, number] | undefined = () => undefined;
  const adatta = (dolce = true) => {
    const i = scelto(), aperta = i !== undefined, k = aperta && W >= 900 ? (W - SCHEDA) / W : 1;
    f.style.transition = dolce ? '' : 'none';
    f.style.transform = k === 1 ? '' : `scale(${k})`;
    telo.style.height = `${misure.altezza * k}px`;
    telo.style.width = `${misure.largo * k}px`;
    telo.style.marginBottom = aperta && W < 900 ? '58vh' : '';
    const p = aperta ? posto(i) : undefined;
    if (!p) return;
    const vedo = W < 900 ? H * 0.36 : H, y = p[1] * k;
    if (y < scorri.scrollTop + 50 || y > scorri.scrollTop + vedo - 40) scorri.scrollTo({ top: y - vedo / 2, behavior: dolce ? 'smooth' : 'auto' });
    if (misure.largo > W && (p[0] < scorri.scrollLeft + 20 || p[0] > scorri.scrollLeft + W - 120)) scorri.scrollTo({ left: p[0] - 60, top: scorri.scrollTop, behavior: 'auto' });
  };
  const rifai = () => {
    W = scena.clientWidth; H = scena.clientHeight;
    f.replaceChildren();
    const r = disegna({ scorri, foglio: f, W, H, stretto: W < 900 });
    misure = { altezza: r.altezza, largo: r.largo ?? W }; posto = r.posto;
    f.style.width = `${misure.largo}px`; f.style.height = `${misure.altezza}px`;
    adatta(false);
  };
  rifai();
  const occhio = new ResizeObserver(() => { if (scena.clientWidth !== W || scena.clientHeight !== H) rifai(); });
  occhio.observe(scena);
  return { adatta, ferma: () => occhio.disconnect(), foglio: f };
}

/** Il mini albero di un argomento: un rametto per ramo, un punto per concetto. */
export function rametti(x: Nodo, alto = 26) {
  const F = x.f, n = F.length, passo = Math.min(4.6, (alto - 3) / Math.max(1, n - 1)), lungo = 16 + 3.5 * Math.min(8, Math.max(...F.map((f) => f.f.length))), c = alto / 2;
  let rami = '', punti = '';
  F.forEach((f, i) => {
    const y = (c + (i - (n - 1) / 2) * passo).toFixed(1);
    rami += `M0 ${c}C7 ${c} 5 ${y} 12 ${y}`;
    for (let j = 0; j < Math.min(8, f.f.length); j++) punti += `M${(15 + j * 3.5).toFixed(1)} ${y}h0`;
  });
  return { largo: lungo, svg: `<svg class="rametti" width="${lungo}" height="${alto}" viewBox="0 0 ${lungo} ${alto}" aria-hidden="true"><path d="${rami}"/><path class="punti" d="${punti}"/></svg>` };
}
