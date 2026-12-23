// «Da dove inizio»: tutta la materia insieme, una fascia per livello. Ogni argomento sta sotto a quello che gli serve, nel colore del suo ramo, e da lui partono i suoi rami minori.
import type { DatoDisciplina } from '../lib/dati';
import { TAPPE, TESTI } from '../lib/lingua';
import { crea, misura, mondo, type Disegno, type Vista } from './mondo';
import { LINGUA, type Nodo } from './nodi';

export interface Legami { prima: Nodo[][]; dopo: Nodo[][]; tutti(i: number): Set<Nodo> }
export function legami(V: Nodo[]): Legami {
  const prima = V.map((x) => (x.a!.pr ?? []).filter((p): p is number => typeof p === 'number').map((p) => V[p]));
  const dopo = V.map((x) => V.filter((y) => prima[y.i!].includes(x)));
  return { prima, dopo, tutti(i) { const s = new Set<Nodo>(), g = (j: number) => prima[j].forEach((p) => { if (!s.has(p)) { s.add(p); g(p.i!); } }); g(i); return s; } };
}

type Passo = Nodo | { vuoto: true };
const vuoto = (z: Passo): z is { vuoto: true } => 'vuoto' in z;

export function strada(scena: HTMLElement, D: DatoDisciplina, V: Nodo[], G: Legami, op: { scelto(): number | undefined; quando(n?: Nodo): void }): Vista {
  const t = TESTI[LINGUA];
  const pilloe: HTMLElement[] = [];
  let accendi: (i?: number) => void = () => {}, trabocca = false;
  const F = mondo(scena, 'strada', ({ f, W: W0, H, tel }): Disegno => {
    // Gli argomenti si leggono sempre. Se in altezza non ci sta, prima si rimpiccioliscono i rami minori (si leggono avvicinandosi), poi si allarga la carta.
    let D1!: Disegno;
    const ci = (m: number, cr: number) => { D1 = stendi(f, W0 * m, H * m, tel, W0 < 900, cr); return W0 < 900 || (D1.h <= H * m + 1 && !trabocca); };
    if (![12.5, 11, 9.5, 8, 7, 6, 5].some((cr) => ci(1, cr))) for (let m = 1.06; m < 3 && ![8, 6, 5].some((cr) => ci(m, cr)); m += 0.06);
    accendi(op.scelto());
    return D1;
  }, op.quando);

  function stendi(f: HTMLElement, W: number, H: number, tel: boolean, stretto: boolean, cr: number): Disegno {
    f.replaceChildren();
    f.style.setProperty('--k', D.k);
    const LX = stretto ? 10 : 150, DX = stretto ? 10 : 24, av = W - LX - DX, gap = stretto ? 10 : 22, cap = av;
    // Ogni argomento è un nome con i suoi rami minori a ventaglio; i fili passano dal nome.
    const corpo = tel ? 15 : 17, riga = cr * 1.24, rami = V.map((x) => x.f.filter((r) => !r.grigio)), quanti = Math.max(...rami.map((r) => r.length));
    const P = V.map((x) => Math.min(av, misura(x.n, corpo, 700) + 24)), L = V.map((_, i) => Math.min(av, P[i] + 14 + cr + Math.max(0, ...rami[i].map((r) => misura(r.n, cr, 500))))), lungo = V.map((_, i) => Math.max(1, ...rami[i].map((r) => misura(r.n, 1, 500)))), corpoR = V.map((_, i) => Math.min(cr, (av - P[i] - 14 - cr) / lungo[i])), hp = corpo * 1.8, alta = Math.max(hp, quanti * riga);
    const alt = new Map<Nodo, number>(), sotto = (x: Nodo): number => alt.get(x) ?? (alt.set(x, 0), alt.set(x, 1 + Math.max(0, ...G.dopo[x.i!].map(sotto))), alt.get(x)!);

    // Righe: prima di ogni argomento c'è sempre tutto quello che gli serve.
    const riga_ = new Map<Nodo, number>(), righe: Nodo[][] = [];
    const fasce = D.tappe!.map((nome, s) => ({ nome, x: V.filter((x) => x.a!.s === s), da: 0, a: 0 })).filter((s) => s.x.length);
    for (const s of fasce) {
      s.da = righe.length;
      let m = [...s.x];
      while (m.length) {
        const ok = m.filter((x) => G.prima[x.i!].every((p) => riga_.has(p))).sort((a, b) => sotto(b) - sotto(a) || a.i! - b.i!);
        if (!ok.length) break;
        const r: Nodo[] = [];
        let w = 0;
        for (const x of ok) { const q = L[x.i!] + gap; if (r.length && w + q > cap) continue; w += q; r.push(x); }
        r.forEach((x) => riga_.set(x, righe.length));
        m = m.filter((x) => !r.includes(x));
        righe.push(r);
      }
      s.a = righe.length;
    }

    // Un filo solo per argomento, dall'ultima cosa che gli serve. I fili lunghi non si disegnano: si accendono passando sul nome.
    const su = new Map<Passo, Passo>(), giu = new Map<Passo, Passo[]>(), fili: { p: Nodo; x: Nodo; via: Passo[] }[] = [];
    const lega = (a: Passo, b: Passo) => { su.set(b, a); giu.set(a, [...(giu.get(a) ?? []), b]); };
    const RR: Passo[][] = righe.map((r) => [...r]);
    for (const x of V) {
      const p = [...G.prima[x.i!]].sort((a, b) => riga_.get(b)! - riga_.get(a)! || +(b.su === x.su) - +(a.su === x.su))[0];
      if (!p) continue;
      const salto = riga_.get(x)! - riga_.get(p)! - 1, via: Passo[] = [];
      if (salto && (stretto || salto > 2)) { if (!stretto) lega(p, x); continue; }
      let u: Passo = p;
      for (let l = riga_.get(p)! + 1; l < riga_.get(x)!; l++) { const z: Passo = { vuoto: true }; RR[l].push(z); via.push(z); lega(u, z); u = z; }
      lega(u, x);
      fili.push({ p, x, via });
    }
    const w = (z: Passo) => (vuoto(z) ? 4 : L[z.i!]), X = new Map<Passo, number>(), aria = (a: Passo, b: Passo) => (vuoto(a) && vuoto(b) ? 7 : gap * (vuoto(a) || vuoto(b) ? 0.7 : 1));
    trabocca = RR.some((r) => r.reduce((s, z, i) => s + w(z) + (i ? aria(r[i - 1], z) : 0), 0) > av);
    const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    // Ognuno più vicino possibile a dove vorrebbe stare, senza toccarsi.
    const metti = (r: Passo[], voglia: (z: Passo) => number) => {
      const n = r.length;
      if (!n) return;
      const c = r.map(voglia), x: number[] = [];
      r.forEach((z, i) => { x[i] = Math.max(i ? x[i - 1] + w(r[i - 1]) / 2 + aria(r[i - 1], z) + w(z) / 2 : LX + w(z) / 2, c[i]); });
      for (let i = n - 1; i >= 0; i--) x[i] = Math.min(x[i], i < n - 1 ? x[i + 1] - w(r[i + 1]) / 2 - aria(r[i], r[i + 1]) - w(r[i]) / 2 : W - DX - w(r[i]) / 2);
      const d = c.reduce((a, b, i) => a + b - x[i], 0) / n, m = Math.max(LX + w(r[0]) / 2 - x[0], Math.min(W - DX - w(r[n - 1]) / 2 - x[n - 1], d));
      r.forEach((z, i) => X.set(z, x[i] + m));
    };
    RR.forEach((r) => { let x = LX + av / 2 - (r.reduce((a, z) => a + w(z) + gap, -gap)) / 2; r.forEach((z) => { X.set(z, x + w(z) / 2); x += w(z) + gap; }); });
    const figli = (z: Passo) => { const f = giu.get(z); return f && media(f.map((y) => X.get(y)!)); }, padre = (z: Passo) => { const p = su.get(z); return p && X.get(p); };
    for (let k = 0; k < 14; k++) for (const r of k % 2 ? [...RR].reverse() : RR) {
      const v = new Map(r.map((z) => [z, (k % 2 ? figli(z) : padre(z) ?? figli(z)) ?? X.get(z)!]));
      if (!(k % 2) || k < 9) r.sort((a, b) => v.get(a)! - v.get(b)!);
      metti(r, (z) => v.get(z)!);
    }
    for (const r of RR) {
      const v = new Map(r.map((z) => [z, (padre(z) ?? X.get(z)!) * 1e3 + X.get(z)!]));
      r.sort((a, b) => v.get(a)! - v.get(b)!);
      metti(r, (z) => { const A = [padre(z), figli(z)].filter((q): q is number => q !== undefined); return A.length ? media(A) : X.get(z)!; });
    }

    const tit = stretto ? 34 : 0, pad = 6, fissi = fasce.length * (tit + pad * 2 + 6), minimo = Math.max(alta + (stretto ? 26 : 12 + cr), hp + 20), s = Math.max(minimo, Math.min(alta * 2, (H - fissi - 8) / RR.length)), alto = Math.max(H, fissi + RR.length * s + 8), hc = alta, Y: number[] = [];
    let y = Math.max(4, (alto - fissi - RR.length * s) / 2);
    fasce.forEach((q, i) => {
      const h = tit + pad * 2 + (q.a - q.da) * s, sez = crea('section', `fascia${!stretto && h < 92 ? ' bassa' : ''}`, '', f, `top:${y}px;height:${h}px;--q:${[6, 11, 17][i] ?? 17}%`);
      crea('i', '', String(i + 1), sez); crea('h2', '', LINGUA === 'en' ? TAPPE[q.nome] ?? q.nome : q.nome, sez); crea('p', '', t.argomenti(q.x.length), sez);
      for (let l = q.da; l < q.a; l++) Y[l] = y + tit + pad + (l - q.da + 0.5) * s;
      y += h + 6;
    });
    const punto = new Map<Passo, [number, number]>();
    RR.forEach((r, l) => r.forEach((z) => punto.set(z, [X.get(z)! - (vuoto(z) ? 0 : (L[z.i!] - P[z.i!]) / 2), Y[l]])));
    const curva = (p: Nodo, x: Nodo, via: Passo[] = []) => {
      let [a, b] = punto.get(p)!;
      b += hp / 2;
      let d = `M${a} ${b}`;
      for (const [c, e] of [...via.flatMap((v) => { const [m, n] = punto.get(v)!; return [[m, n - hc / 2], [m, n + hc / 2]]; }), [punto.get(x)![0], punto.get(x)![1] - hp / 2]]) { const m = (b + e) / 2; d += `C${a} ${m} ${c} ${m} ${c} ${e}`; a = c; b = e; }
      return d;
    };
    f.insertAdjacentHTML('beforeend', `<svg class="fili" width="${W}" height="${alto}" aria-hidden="true"><g>${fili.map((l) => `<path stroke="${l.p.k}" d="${curva(l.p, l.x, l.via)}"/>`).join('')}</g><g class="luce"></g></svg>`);
    const luce = f.querySelector('.luce')!;
    // Nell'ordine in cui si leggono, così anche con la tastiera si va dalle basi in poi.
    righe.forEach((r, l) => [...r].sort((a, b) => X.get(a)! - X.get(b)!).forEach((x) => {
      const i = x.i!, sx = X.get(x)! - L[i] / 2, e = crea('div', `passo${(x.a!.pr ?? []).length ? '' : ' inizio'}`, '', f, `--k:${x.k};left:${sx}px;top:${Y[l] - hc / 2}px;width:${L[i]}px;height:${hc}px`);
      e.dataset.i = String(i); e.dataset.n = `2-${x.id}`;
      const b = crea('button', 'titolo', x.n, e, `font-size:${corpo}px;width:${P[i]}px;height:${hp}px`);
      b.type = 'button';
      const n = rami[i].length, y = (j: number) => hc / 2 + (j - (n - 1) / 2) * riga;
      e.insertAdjacentHTML('beforeend', `<svg width="${L[i]}" height="${hc}" aria-hidden="true"><path d="${rami[i].map((_, j) => `M${P[i]} ${hc / 2}C${P[i] + 5 + cr / 2} ${hc / 2} ${P[i] + 3 + cr / 3} ${y(j)} ${P[i] + 7 + cr} ${y(j)}`).join('')}"/></svg>`);
      rami[i].forEach((r, j) => crea('span', '', r.n, e, `left:${P[i] + 10 + cr}px;top:${y(j)}px;font-size:${corpoR[i].toFixed(2)}px`));
      pilloe[i] = e;
    }));
    const posti: Disegno['posti'] = new Map(V.map((x) => [x, { q: [X.get(x)! - L[x.i!] / 2, Y[riga_.get(x)!] - hc / 2, L[x.i!], hc], s: cr / 13 }]));
    accendi = (i) => {
      const x = i === undefined ? undefined : V[i], serve = x && G.tutti(x.i!);
      f.classList.toggle('acceso', !!x);
      V.forEach((z) => { const c = pilloe[z.i!].classList; c.toggle('serve', !!serve?.has(z)); c.toggle('lui', z === x); });
      luce.innerHTML = x ? [x, ...serve!].flatMap((z) => G.prima[z.i!].map((p) => `<path stroke="${p.k}" d="${curva(p, z, fili.find((l) => l.p === p && l.x === z)?.via)}"/>`)).join('') : '';
    };
    return { w: W, h: alto, posti, tetto: 1.7 };
  }

  let ora: number | undefined;
  const sopra = (e: Event) => {
    if (e instanceof PointerEvent && (e.pointerType !== 'mouse' || e.buttons)) return;
    if (e.type === 'focusin' && !(e.target as HTMLElement).matches(':focus-visible')) return;
    const b = (e.target as HTMLElement).closest<HTMLElement>('.passo'), i = b ? Number(b.dataset.i) : undefined;
    if (i === ora) return;
    ora = i;
    accendi(i ?? op.scelto());
  };
  const via = () => { ora = undefined; accendi(op.scelto()); };
  scena.addEventListener('pointerover', sopra); scena.addEventListener('focusin', sopra);
  scena.addEventListener('pointerleave', via); scena.addEventListener('focusout', via);
  return {
    ...F,
    vai(n, subito, segna) { ora = undefined; F.vai(n, subito, segna); accendi(op.scelto()); },
    ferma() { F.ferma(); scena.removeEventListener('pointerover', sopra); scena.removeEventListener('focusin', sopra); scena.removeEventListener('pointerleave', via); scena.removeEventListener('focusout', via); },
  };
}
