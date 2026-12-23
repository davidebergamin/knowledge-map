// «Nel tempo»: una linea sola, una fascia per ramo, una barra per argomento.
import type { DatoDisciplina } from '../lib/dati';
import { TESTI } from '../lib/lingua';
import { crea, foglio, misura, type Vista } from './foglio';
import { LINGUA, type Nodo } from './nodi';

const t = TESTI[LINGUA];
const OGGI = new Date().getFullYear();
const TACCHE = [-3.5e6, -1e6, -1e5, -2e4, -1e4, -5000, -3000, -2000, -1000, -500, 1, 500, 1000, 1300, 1500, 1600, 1700, 1800, 1850, 1900, 1950, OGGI];
export const periodo = ([a, b]: [number, number]) => (a === b ? t.anno(a) : b >= OGGI ? t.dalOggi(t.anno(a)) : t.dalAl(t.anno(a), t.anno(b)));

export function tempo(scena: HTMLElement, D: DatoDisciplina, rami: Nodo[], op: { scelto(): number | undefined; sopra(i?: number): void }): Vista {
  let barre = new Map<number, HTMLElement>();
  const segna = (i?: number) => barre.forEach((b, j) => b.classList.toggle('lui', j === i));
  const F = foglio(scena, 'tempo', ({ scorri, foglio: f, W: W0, H, stretto }) => {
    barre = new Map();
    f.style.setProperty('--k', D.k);
    const LX = stretto ? 14 : 212, DX = stretto ? 20 : 34;
    const Q = rami.flatMap((r) => r.f).filter((x) => x.a!.t), inizi = Q.map((x) => x.a!.t![0]), primo = Math.min(...inizi), ultimo = Math.min(OGGI, Math.max(...Q.map((x) => x.a!.t![1])));
    // Ai periodi in cui è successo di più tocca più spazio.
    let K = TACCHE.slice(Math.max(0, TACCHE.findLastIndex((k) => k <= primo)), TACCHE.findIndex((k) => k >= ultimo) + 1);
    const conta = () => K.slice(1).map((k, i) => inizi.filter((a) => a < k && (a >= K[i] || !i)).length);
    const c0 = conta();
    K = K.filter((k, i) => !i || i === K.length - 1 || k === 1 || c0[i] > 0 || (i + 1 < K.length && c0[i + 1] > 0 && k >= 1500));
    const pesi = conta().map((c) => 0.55 + Math.sqrt(c)), somma = pesi.reduce((a, b) => a + b, 0);
    const nome = (k: number) => (k === OGGI ? t.oggi : t.anno(k)), larghi = K.map((k) => misura(nome(k), 15)), min = pesi.map((_, i) => (larghi[i] + larghi[i + 1]) / 2 + 16), tutte = min.reduce((a, b) => a + b, 0);
    const W = Math.max(stretto ? 860 : W0, LX + DX + larghi[0] / 2 + tutte), da = LX + (stretto ? larghi[0] / 2 : 0), libero = Math.max(0, W - DX - da - tutte), xs = [da];
    pesi.forEach((p, i) => xs.push(xs[i] + min[i] + (libero * p) / somma));
    const X = (a: number) => { a = Math.max(K[0], Math.min(K[K.length - 1], a)); let i = 0; while (i < K.length - 2 && a >= K[i + 1]) i++; return xs[i] + ((xs[i + 1] - xs[i]) * (a - K[i])) / (K[i + 1] - K[i]); };
    const gruppi = rami.map((r) => {
      const fine: number[] = [];
      const o = r.f.filter((x) => x.a!.t).sort((a, b) => a.a!.t![0] - b.a!.t![0] || a.a!.t![1] - b.a!.t![1]).map((x) => {
        const [i0, i1] = x.a!.t!, a = X(i0), b = Math.max(12, X(i1) - a), tx = misura(x.n, 15) + 26, fuori = b < tx, w = fuori ? b + tx - 6 : b, sx = a + w > W - 10 ? a - (w - b) : a;
        let i = 0;
        while (fine[i] > sx - 10) i++;
        fine[i] = sx + w;
        return { x, i, b, w, sx, cl: fuori ? (sx < a ? ' fine' : ' fuori') : '' };
      });
      return { r, o, k: fine.length };
    }).filter((x) => x.o.length);
    const tit = stretto ? 26 : 0, su = 46, fissi = su + gruppi.length * (16 + tit) + 6, righe = gruppi.reduce((a, b) => a + b.k, 0), q = Math.max(28, Math.min(40, (H - fissi) / righe)), alto = Math.max(H, fissi + righe * q);
    const asse = crea('div', 'asse', '', f), posti = new Map<number, [number, number]>();
    K.forEach((k, i) => crea('span', i === K.length - 1 ? 'fine' : i ? '' : 'primo', nome(k), asse, `left:${xs[i]}px`));
    let y = su;
    for (const s of gruppi) {
      const h = tit + 10 + s.k * q, sez = crea('section', 'corsia', '', f, `top:${y}px;height:${h}px`);
      crea('h2', '', s.r.n, sez);
      for (const o of s.o) {
        const yy = y + tit + 5 + (o.i + 0.5) * q, e = crea('button', `barra${o.cl}`, '', f, `left:${o.sx}px;top:${yy}px;width:${o.w}px;--b:${o.b}px`);
        e.type = 'button'; e.dataset.i = String(o.x.i);
        crea('span', '', o.x.n, e);
        barre.set(o.x.i!, e); posti.set(o.x.i!, [o.sx, yy]);
      }
      y += h + 6;
    }
    xs.forEach((x) => crea('u', '', '', f, `left:${x}px;top:${su - 8}px;height:${y - su + 8}px`));
    if (stretto) requestAnimationFrame(() => { if (op.scelto() === undefined) scorri.scrollLeft = W; });
    segna(op.scelto());
    return { altezza: alto, largo: W, posto: (i) => posti.get(i) };
  }, op.scelto);
  const sopra = (e: Event) => { if (e instanceof PointerEvent && e.pointerType !== 'mouse') return; const b = (e.target as HTMLElement).closest<HTMLElement>('.barra'); op.sopra(b ? Number(b.dataset.i) : undefined); };
  F.foglio.addEventListener('pointerover', sopra); F.foglio.addEventListener('focusin', sopra); F.foglio.addEventListener('pointerleave', () => op.sopra());
  return { scegli(i) { segna(i); F.adatta(); }, ferma: F.ferma };
}
