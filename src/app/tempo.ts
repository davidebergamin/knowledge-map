// «Nel tempo»: una linea sola, una fascia per ramo, una barra per argomento con dentro tutti i suoi nomi.
import type { DatoDisciplina } from '../lib/dati';
import { TESTI } from '../lib/lingua';
import { crea, misura, mondo, riempi, type Disegno, type Vista } from './mondo';
import { LINGUA, type Nodo } from './nodi';

const t = TESTI[LINGUA];
const OGGI = new Date().getFullYear();
const TACCHE = [-3.5e6, -1e6, -1e5, -2e4, -1e4, -5000, -3000, -2000, -1000, -500, 1, 500, 1000, 1300, 1500, 1600, 1700, 1800, 1850, 1900, 1950, OGGI];
export const periodo = ([a, b]: [number, number]) => (a === b ? t.anno(a) : b >= OGGI ? t.dalOggi(t.anno(a)) : t.dalAl(t.anno(a), t.anno(b)));

export function tempo(scena: HTMLElement, D: DatoDisciplina, rami: Nodo[], op: { scelto(): number | undefined; quando(n?: Nodo): void }): Vista {
  let barre = new Map<number, HTMLElement>(), finisci: () => void = () => {};
  const segna = (i?: number) => barre.forEach((b, j) => b.classList.toggle('lui', j === i));
  const F = mondo(scena, 'tempo', ({ f, W: W0, H, tel }): Disegno => {
    let D1!: Disegno;
    for (let m = 1; m < 3; m += 0.06) { D1 = stendi(f, W0 * m, H * m, tel, W0 < 900); if (W0 < 900 || D1.h <= H * m + 1) break; }
    finisci(); segna(op.scelto());
    return D1;
  }, op.quando);
  function stendi(f: HTMLElement, W0: number, H: number, tel: boolean, stretto: boolean): Disegno {
    f.replaceChildren();
    barre = new Map();
    f.style.setProperty('--k', D.k);
    const LX = stretto ? 14 : 170, DX = tel ? 125 : 140; // a destra ci stanno i nomi di quello che è cominciato da poco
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
        const [i0, i1] = x.a!.t!, a = X(i0), b = Math.max(12, X(i1) - a), lt = misura(x.n, 15) + 18, w = Math.max(b, lt + (tel ? 110 : 125)), sx = a + w <= W - 16 ? a : a - lt;
        let i = 0;
        while (fine[i] > sx - 12) i++;
        fine[i] = sx + w;
        return { x, i, b, w, sx, a: a - sx, lt };
      });
      return { r, o, k: fine.length };
    }).filter((x) => x.o.length);
    const tit = stretto ? 26 : 0, su = 46, fissi = su + gruppi.length * (16 + tit) + 6, righe = gruppi.reduce((a, b) => a + b.k, 0), minimo = tel ? 33 : 29, q = Math.max(minimo, Math.min(46, (H - fissi) / righe)), hc = q - 4, alto = Math.max(H, fissi + righe * q);
    const asse = crea('div', 'asse', '', f), posti: Disegno['posti'] = new Map(), dopo: (() => void)[] = [];
    K.forEach((k, i) => crea('span', i === K.length - 1 ? 'fine' : i ? '' : 'primo', nome(k), asse, `left:${xs[i]}px`));
    let y = su;
    for (const s of gruppi) {
      const h = tit + 10 + s.k * q, sez = crea('section', 'corsia', '', f, `top:${y}px;height:${h}px`);
      crea('h2', '', s.r.n, sez);
      for (const o of s.o) {
        const yy = y + tit + 5 + o.i * q + 2, e = crea('div', 'carta barra', '', f, `left:${o.sx}px;top:${yy}px;width:${o.w}px;height:${hc}px;--a:${o.a}px;--b:${o.b}px`);
        e.dataset.i = String(o.x.i); e.dataset.n = `2-${o.x.id}`;
        const b = crea('button', 'titolo', o.x.n, e);
        b.type = 'button';
        barre.set(o.x.i!, e);
        const largo = Math.min(o.w - o.lt - 6, 560), aria = hc * 0.24;
        dopo.push(() => {
          const c = riempi(o.x, [o.lt, aria, largo, hc - aria - 1.5], e, [{ n: periodo(o.x.a!.t!) + (D.vere ? '' : ` (${t.stima})`), voci: [] }]);
          posti.set(o.x, c ? { q: [o.sx + o.lt, yy, c.w, hc], s: c.s, tit: { e: b, x: 11, y: hc / 2 - 9.4, w: o.lt - 10, h: 18.8, nx: o.lt, ny: aria + 0.5, nw: c.w, aria, ox: o.sx } } : { q: [o.sx, yy, o.w, hc] });
        });
      }
      y += h + 6;
    }
    xs.forEach((x) => crea('u', '', '', f, `left:${x}px;top:${su - 8}px;height:${y - su + 8}px`));
    finisci = () => dopo.forEach((d) => d());
    return { w: W, h: alto, posti, avvio: 1 };
  }
  return { ...F, vai(n, subito, segnato) { F.vai(n, subito, segnato); segna(op.scelto()); } };
}
