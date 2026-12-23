// «Cosa contiene»: una mappa concettuale. Quello che si apre diventa il centro, e tutto quello che contiene gli sta intorno.
import { misura, mondo, tra, type Disegno, type Vista } from './mondo';
import { antenati, tingi, type Nodo } from './nodi';
import { corpi, posa, type Corpi, type Filo, type Posa } from './posa';

export const pulito = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const n1 = (v: number) => v.toFixed(1);
/** Un ramo che si assottiglia, da `a` a `b`. */
function vena({ p }: Filo, a: number, b: number) {
  const su: string[] = [], giu: string[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14, u = 1 - t, P = (o: number) => u * u * u * p[o] + 3 * u * u * t * p[2 + o] + 3 * u * t * t * p[4 + o] + t * t * t * p[6 + o], T = (o: number) => 3 * u * u * (p[2 + o] - p[o]) + 6 * u * t * (p[4 + o] - p[2 + o]) + 3 * t * t * (p[6 + o] - p[4 + o]);
    const dx = T(0), dy = T(1), d = Math.hypot(dx, dy) || 1, r = a + (b - a) * t;
    su.push(`${n1(P(0) - (dy / d) * r)} ${n1(P(1) + (dx / d) * r)}`); giu.unshift(`${n1(P(0) + (dy / d) * r)} ${n1(P(1) - (dx / d) * r)}`);
  }
  return `M${su.join('L')}L${giu.join('L')}Z`;
}
const corpoCentro = (righe: string[], w: number) => Math.min((w * 0.81) / Math.max(...righe.map((r) => misura(r, 1, 700))), (w * 0.52) / righe.length);
export const chiave = (n: Nodo) => `${n.d}-${n.id}`;

/** I nomi e i fili di un disegno, già scritti. `X` è quello che sta al centro. */
export function traccia(P: Pick<Posa, 'scritte' | 'fili' | 'x0' | 'y0'>, c: Corpi, X: Nodo) {
  const { x0, y0 } = P;
  const fini = new Map<string, string[]>(), medi = new Map<string, string[]>();
  let vene = '', html = '';
  const primo = P.scritte.some((s) => s.l === 1) ? 1 : 2, maxq = Math.max(...X.f.map((b) => b.q));
  // Sul telefono ci si avvicina molto: un ramo troppo grosso riempirebbe lo schermo.
  const forte = Math.min(c[primo === 1 ? 'd1' : 'd2'], c.tel ? 68 : Infinity);
  for (const q of P.fili) {
    if (q.l === primo) vene += `<path fill="${q.k}" d="${vena(q, forte * (0.1 + 0.24 * Math.sqrt(q.q / maxq)), forte * 0.07)}"/>`;
    else if (q.l === 2) vene += `<path fill="${q.k}" fill-opacity=".62" d="${vena(q, c.d2 * 0.13, c.d2 * 0.055)}"/>`;
    else { const m = q.l === 3 ? medi : fini, p = q.p.map(n1); (m.get(q.k) ?? m.set(q.k, []).get(q.k)!).push(`M${p[0]} ${p[1]}C${p.slice(2).join(' ')}`); }
  }
  const tratti = (m: Map<string, string[]>) => [...m].map(([k, d]) => `<path stroke="${k}" d="${d.join('')}"/>`).join('');
  for (const s of P.scritte) {
    const x = s.x, corpo = [0, c.d1, c.d2, c.rm, c.v][s.l], tag = x.href && s.l && (s.l < 3 || s.l === 4 || x.d < 3) ? 'a' : s.l ? 'span' : 'h2';
    const dove = `left:${n1(s.cx - x0)}px;top:${n1(s.cy - y0)}px;--k:${x.t ?? x.k}`;
    const attr = tag === 'a' ? ` href="${pulito(x.href!)}"${x.lingua ? ` target="_blank" rel="noopener" hreflang="${x.lingua}"` : ''}${s.l > 2 ? ' tabindex="-1"' : ''}` : '';
    const testo = s.righe.map(pulito).join('\n');
    if (!s.l) { const anello = x.k ? '' : `;--anello:conic-gradient(${x.f.map((a, i) => `${a.k} ${n1((i * 360) / x.f.length)}deg ${n1(((i + 1) * 360) / x.f.length)}deg`).join(',')})`; html += `<h2 class="radice${anello && ' tutto'}" data-n="${chiave(x)}" style="${dove}${anello};width:${n1(s.w)}px;height:${n1(s.h)}px;font-size:${n1(corpoCentro(s.righe, s.w))}px">${testo}</h2>`; }
    else if (s.l < 3) html += `<${tag}${attr} class="nodo l${x.su === X ? 1 : 2}" data-n="${pulito(chiave(x))}" style="${dove};width:${n1(s.w)}px;height:${n1(s.h)}px;font-size:${n1(corpo)}px">${x.ic ? `<svg viewBox="0 0 256 256" aria-hidden="true">${x.ic}</svg>` : ''}<span>${testo}</span></${tag}>`;
    else html += `<${tag}${attr} class="${s.l === 3 ? 'rm' : 'v'}${s.lato < 0 ? ' sx' : ''}" data-n="${pulito(chiave(x))}" style="${dove}${s.l === 3 ? `;font-size:${n1(corpo)}px` : ''}">${testo}</${tag}>`;
  }
  return { fini: tratti(fini), medi: tratti(medi), vene, html };
}

export function raggiera(scena: HTMLElement, R: Nodo, op: { centro?: Nodo; fino?: number; quando(n?: Nodo): void }): Vista {
  let centro = op.centro ?? R, F!: Vista, segnato: Nodo | undefined;
  const fatte = new Map<string, Posa>(); // tornando indietro il disegno è già pronto
  const apri = () => {
    const X = centro, fino = X.d ? 9 : op.fino ?? 9;
    tingi(X);
    F = mondo(scena, 'raggiera', ({ f, W, H }): Disegno => {
      const forma = tra(W / H, 0.5, 2.3);
      const chi = `${chiave(X)} ${W}x${H}`, c = corpi(X, W, H, fino), P = fatte.get(chi) ?? posa(X, c, forma, fino);
      fatte.set(chi, P);
      const { x0, y0, w, h } = P, posti: Disegno['posti'] = new Map(), { fini, medi, vene, html } = traccia(P, c, X);
      f.innerHTML = `<svg class="fili" width="${n1(w)}" height="${n1(h)}" viewBox="${n1(x0)} ${n1(y0)} ${n1(w)} ${n1(h)}" aria-hidden="true"><g class="fini">${fini}</g><g class="medi">${medi}</g>${vene}</svg>${html}`;
      for (const [x, [a, b, e, g]] of P.gruppi) posti.set(x, { q: [a - x0, b - y0, e, g], s: x.d === 2 ? 1 : undefined });
      if (segnato) f.querySelector(`[data-n="${CSS.escape(chiave(segnato))}"]`)?.classList.add('segnato');
      return { w, h, posti, massimo: 1.45 };
    }, (n) => op.quando(n ?? X));
  };
  apri();
  /** Dove si vede ora un nodo, rispetto alla scena. */
  const vede = (n: Nodo): [number, number] | undefined => {
    const e = scena.querySelector(`.mondo:not(.va) [data-n="${CSS.escape(chiave(n))}"]`), s = scena.getBoundingClientRect(), r = e?.getBoundingClientRect();
    return r && [r.left + r.width / 2 - s.left, r.top + r.height / 2 - s.top];
  };
  return {
    vai(n, subito, segna) {
      const nuovo = n ?? R;
      segnato = segna;
      if (nuovo === centro) { scena.querySelectorAll('.segnato').forEach((e) => e.classList.remove('segnato')); if (segna) scena.querySelector(`[data-n="${CSS.escape(chiave(segna))}"]`)?.classList.add('segnato'); return F.vai(undefined, subito); }
      const prima = centro, dentro = antenati(nuovo).includes(prima), vecchia = scena.querySelector<HTMLElement>('.mondo:not(.va)')!, da = vede(nuovo), cuore = vede(prima);
      scena.querySelectorAll('.va').forEach((e) => e.remove());
      F.ferma();
      centro = nuovo;
      apri();
      if (subito || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      // Entrando, il nodo toccato cresce e va al centro; tornando indietro, il centro rientra nel suo posto.
      const mondoNuovo = scena.querySelector<HTMLElement>('.mondo:not(.va)')!, C = vede(nuovo)!, op_ = { duration: 460, easing: 'cubic-bezier(.3,.7,.2,1)' }, porta = (s: number, a: number[], b: number[]) => ({ translate: `${b[0] - s * a[0]}px ${b[1] - s * a[1]}px`, scale: String(s) });
      vecchia.classList.add('va'); scena.prepend(vecchia);
      const fermo = porta(1, [0, 0], [0, 0]);
      if (dentro && da) { vecchia.animate([{ ...fermo, opacity: 1 }, { ...porta(2.4, da, C), opacity: 0 }], op_).finished.finally(() => vecchia.remove()); mondoNuovo.animate([{ ...porta(0.25, C, da), opacity: 0 }, { ...fermo, opacity: 1 }], op_); }
      else {
        const casa = vede(prima) ?? C;
        vecchia.animate([{ ...fermo, opacity: 1 }, { ...porta(0.25, cuore ?? C, casa), opacity: 0 }], op_).finished.finally(() => vecchia.remove());
        mondoNuovo.animate([{ ...porta(2, casa, cuore ?? C), opacity: 0 }, { ...fermo, opacity: 1 }], op_);
      }
    },
    ingrandisci: (k) => F.ingrandisci(k), scorri: (x, y) => F.scorri(x, y), ferma: () => F.ferma(), prova: () => F.prova(),
  };
}
