// «Dalle basi all'avanzato»: tutta la materia su un piano solo. Al centro la materia, intorno le basi, poi l'intermedio, fuori l'avanzato.
// Ogni argomento è aperto per intero, come nella mappa, e parte da quello che gli serve.
import type { DatoDisciplina } from '../lib/dati';
import { TAPPE } from '../lib/lingua';
import { cammino, contorno, type Cammino, type Legame } from './cammino';
import { misura, mondo, tra, type Disegno, type Vista } from './mondo';
import { LINGUA, tingi, type Nodo } from './nodi';
import { corpi, muovi, trasla, type Corpi } from './posa';
import { n1, pulito, traccia } from './raggiera';

export interface Legami { prima: Nodo[][]; dopo: Nodo[][]; tutti(i: number): Set<Nodo> }
export function legami(V: Nodo[]): Legami {
  const prima = V.map((x) => (x.a!.pr ?? []).filter((p): p is number => typeof p === 'number').map((p) => V[p]));
  const dopo = V.map((x) => V.filter((y) => prima[y.i!].includes(x)));
  return { prima, dopo, tutti(i) { const s = new Set<Nodo>(), g = (j: number) => prima[j].forEach((p) => { if (!s.has(p)) { s.add(p); g(p.i!); } }); g(i); return s; } };
}

export function strada(scena: HTMLElement, D: DatoDisciplina, R: Nodo, V: Nodo[], G: Legami, op: { scelto(): number | undefined; quando(n?: Nodo): void }): Vista {
  const livelli = D.tappe!.map((s) => (LINGUA === 'en' ? TAPPE[s] : s)), fatti = new Map<string, [Cammino, Corpi]>();
  let accendi: (i?: number) => void = () => {};
  tingi(R);
  const F = mondo(scena, 'raggiera strada', ({ f, W, H }): Disegno => {
    const forma = tra(W / H, 0.5, 2.3), chi = `${W}x${H}`;
    if (!fatti.has(chi)) {
      const c = corpi(R, W, H);
      c.d2 *= 1.6; // qui conta leggere subito gli argomenti
      fatti.set(chi, [cammino(R, V, G.prima, G.dopo, livelli.length, c, forma, livelli.map((s) => misura(s, 1, 700))), c]);
    }
    const [P, c] = fatti.get(chi)!, { x0, y0 } = P, posti: Disegno['posti'] = new Map(), forte = c.d2 * 0.17;
    const zone = [...P.zone].reverse().map((z) => `<path fill="${['#fff', '#f1f3f8', '#e4e8f1'][z.s]}" stroke="#d3d9e6" stroke-width="${n1(c.v * 0.25)}" d="M${contorno(z.confine, P.forma).map((p) => p.map(n1).join(' ')).join('L')}Z"/>`).join('');
    const pt = (p: number[]) => `${n1(p[0])} ${n1(p[1])}`;
    /** Il disegno di un filo: le svolte sono sempre tonde. */
    const via = ({ p, giro }: Legame) => (p ? `M${pt(p[0])}L${pt(p[1])}C${p.slice(2, 5).map(pt).join(' ')}L${pt(p[5])}` : `M${pt(giro![0])}${giro!.slice(1, -1).map((q, i) => {
      const verso = (o: number[]) => { const l = Math.hypot(o[0] - q[0], o[1] - q[1]) || 1, r = Math.min(l / 2, c.v * 4) / l; return [q[0] + (o[0] - q[0]) * r, q[1] + (o[1] - q[1]) * r]; };
      return `L${pt(verso(giro![i]))}Q${pt(q)} ${pt(verso(giro![i + 2]))}`;
    }).join('')}L${pt(giro!.at(-1)!)}`);
    const vie = P.legami.map((l) => `<path class="via" data-a="${l.a.i}" stroke="${(l.da ?? l.a).t}" data-da="${l.da?.i ?? ''}" d="${via(l)}"/>`).join('');
    let fiori = '', html = '';
    for (const q of P.fermate) {
      const E = traccia({ scritte: q.fiore.scritte.map((s) => muovi(s, q.X, q.Y)), fili: q.fiore.fili.map((l) => trasla(l, q.X, q.Y)), x0, y0 }, c, R), i = q.x.i!;
      fiori += `<g class="passo" data-i="${i}"><g class="fini">${E.fini}</g><g class="medi">${E.medi}</g></g>`;
      html += `<div class="passo" data-i="${i}">${G.prima[i].length || (q.x.a!.pr ?? []).length ? E.html : E.html.replace('class="nodo', 'class="inizio nodo')}</div>`;
      posti.set(q.x, { q: [q.box[0] - x0, q.box[1] - y0, q.box[2], q.box[3]], s: 1 });
    }
    const centro = traccia({ scritte: [{ x: R, l: 0, cx: 0, cy: 0, w: P.raggio * 2, h: P.raggio * 2, righe: P.righe, lato: 1 }], fili: [], x0, y0 }, c, R).html;
    const nomi = P.zone.map((z) => `<h2 class="livello" style="left:${n1(z.titolo[0] - x0)}px;top:${n1(z.titolo[1] - y0)}px;width:${n1(z.titolo[2])}px;height:${n1(z.titolo[3])}px;font-size:${n1(c.d1)}px">${pulito(livelli[z.s])}</h2>`).join('');
    f.innerHTML = `<svg class="fili" width="${n1(P.w)}" height="${n1(P.h)}" viewBox="${n1(x0)} ${n1(y0)} ${n1(P.w)} ${n1(P.h)}" aria-hidden="true" style="--forte:${n1(forte)}px">${zone}<g class="vie">${vie}</g>${fiori}</svg>${nomi}${centro}${html}`;
    const passi = [...f.querySelectorAll<HTMLElement>('.passo')], fili = [...f.querySelectorAll<SVGElement>('.via')];
    accendi = (i) => {
      const x = i === undefined ? undefined : V[i], serve = x && G.tutti(x.i!);
      f.classList.toggle('acceso', !!x);
      for (const e of passi) { const z = V[Number(e.dataset.i)]; e.classList.toggle('serve', !!serve?.has(z)); e.classList.toggle('lui', z === x); }
      for (const e of fili) { const z = V[Number(e.dataset.a)]; e.classList.toggle('si', !!x && (z === x || serve!.has(z)) && (!e.dataset.da || serve!.has(V[Number(e.dataset.da)]))); }
    };
    accendi(op.scelto());
    return { w: P.w, h: P.h, posti, massimo: 1.45 };
  }, op.quando);

  let ora: number | undefined, attesa = 0;
  const mostra = (i?: number) => { clearTimeout(attesa); if (i !== ora) { ora = i; accendi(i ?? op.scelto()); } };
  const suo = (e: Event) => { const b = (e.target as HTMLElement).closest('.nodo')?.closest<HTMLElement>('.passo'); return b ? Number(b.dataset.i) : undefined; };
  /** Con il mouse si accende solo da fermi: mentre la mappa si muove i nomi passano sotto al cursore e tutto lampeggerebbe. */
  const sopra = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    const i = suo(e);
    clearTimeout(attesa);
    if (i !== ora) attesa = window.setTimeout(() => { if (!scena.querySelector('.mondo.moto')) mostra(i); }, 90);
  };
  const fuoco = (e: FocusEvent) => { if ((e.target as HTMLElement).matches(':focus-visible')) mostra(suo(e)); };
  const via = () => mostra();
  const eventi = [['pointermove', sopra], ['focusin', fuoco], ['pointerleave', via], ['focusout', via], ['pointerdown', via], ['wheel', via]] as [string, EventListener][];
  for (const [n, q] of eventi) scena.addEventListener(n, q, { passive: true });
  return {
    ...F,
    vai(n, subito, segna) { clearTimeout(attesa); ora = undefined; F.vai(n, subito, segna); accendi(op.scelto()); },
    ferma() { F.ferma(); clearTimeout(attesa); for (const [n, q] of eventi) scena.removeEventListener(n, q); },
  };
}
