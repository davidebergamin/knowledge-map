// «Cosa contiene»: una mappa concettuale. Quello che si apre diventa il centro, e tutto quello che contiene gli sta intorno.
import type { Misure } from './calcola';
import { anticipa, conto, type Conto } from './conti';
import { crea, misura, mondo, type Disegno, type Vista } from './mondo';
import { chiave, tingi, type Nodo } from './nodi';
import type { Raggi } from './pittori';
import type { Corpi, Filo, Posa, R4, Scritta } from './posa';
import { MASSIMO, dipingiPrima, strati } from './strati';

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
export const corpoCentro = (righe: string[], w: number) => Math.min((w * 0.81) / Math.max(...righe.map((r) => misura(r, 1, 700))), (w * 0.52) / righe.length);

/** Dove sta un nome piccolo: l'angolo in alto a sinistra e le misure. */
const posto = (s: Scritta, rm: number): R4 => { const h = s.l === 3 ? s.righe.length * rm * 1.12 : 17; return [s.cx - s.w / 2, s.cy - h / 2, s.w, h]; };
/** I nomi e i fili di un disegno, già scritti. `X` è quello che sta al centro. */
export function traccia(P: Pick<Posa, 'scritte' | 'fili' | 'x0' | 'y0'>, c: Corpi, X: Nodo) {
  const { x0, y0 } = P;
  const fini = new Map<string, string[]>(), medi = new Map<string, string[]>();
  const vene: Raggi['vie'] = [];
  let html = '';
  const primo = P.scritte.some((s) => s.l === 1) ? 1 : 2, maxq = Math.max(...X.f.map((b) => b.q));
  // Sul telefono ci si avvicina molto: un ramo troppo grosso riempirebbe lo schermo.
  const forte = Math.min(c[primo === 1 ? 'd1' : 'd2'], c.tel ? 68 : Infinity);
  for (const q of P.fili) {
    if (q.l === primo) vene.push({ d: vena(q, forte * (0.1 + 0.24 * Math.sqrt(q.q / maxq)), forte * 0.07), k: q.k, alfa: 1 });
    else if (q.l === 2) vene.push({ d: vena(q, c.d2 * 0.13, c.d2 * 0.055), k: q.k, alfa: 0.62 });
    else { const m = q.l === 3 ? medi : fini, p = q.p.map(n1); (m.get(q.k) ?? m.set(q.k, []).get(q.k)!).push(`M${p[0]} ${p[1]}C${p.slice(2).join(' ')}`); }
  }
  const tratti = (m: Map<string, string[]>) => [...m].map(([k, d]) => `<path stroke="${k}" d="${d.join('')}"/>`).join('');
  for (const s of P.scritte) {
    const x = s.x, corpo = [0, c.d1, c.d2, c.rm, c.v][s.l], tag = x.href && s.l && (s.l < 3 || s.l === 4 || x.d < 3) ? 'a' : s.l ? 'span' : 'h2';
    const [px, py] = s.l > 2 ? posto(s, c.rm) : [s.cx, s.cy], dove = `left:${n1(px - x0)}px;top:${n1(py - y0)}px;--k:${x.t ?? x.k}`;
    const attr = tag === 'a' ? ` href="${pulito(x.href!)}"${x.lingua ? ` target="_blank" rel="noopener" hreflang="${x.lingua}"` : ''}${s.l > 2 ? ' tabindex="-1"' : ''}` : '';
    const testo = s.righe.map(pulito).join('\n');
    if (!s.l) { const anello = x.k ? '' : `;--anello:conic-gradient(${x.f.map((a, i) => `${a.k} ${n1((i * 360) / x.f.length)}deg ${n1(((i + 1) * 360) / x.f.length)}deg`).join(',')})`; html += `<h2 class="radice${anello && ' tutto'}" data-n="${chiave(x)}" style="${dove}${anello};width:${n1(s.w)}px;height:${n1(s.h)}px;font-size:${n1(corpoCentro(s.righe, s.w))}px">${testo}</h2>`; }
    else if (s.l < 3) html += `<${tag}${attr} class="nodo l${x.su === X ? 1 : 2}" data-n="${pulito(chiave(x))}" style="${dove};width:${n1(s.w)}px;height:${n1(s.h)}px;font-size:${n1(corpo)}px">${x.ic ? `<svg viewBox="0 0 256 256" aria-hidden="true">${x.ic}</svg>` : ''}<span>${testo}</span></${tag}>`;
    else html += `<${tag}${attr} class="${s.l === 3 ? 'rm' : 'v'}${s.lato < 0 ? ' sx' : ''}" data-n="${pulito(chiave(x))}" style="${dove}${s.l === 3 ? `;font-size:${n1(corpo)}px` : ''}">${testo}</${tag}>`;
  }
  const linee = (m: Map<string, string[]>, alfa: number, w: number) => [...m].map(([k, d]) => ({ d: d.join(''), k, alfa, w }));
  return { fini: () => tratti(fini), medi: () => tratti(medi), html, vie: () => [...linee(fini, 0.42, 1.1), ...linee(medi, 0.55, 2.4), ...vene] };
}

/** I nomi piccoli, che nella mappa sono migliaia, si dipingono. Gli altri sono elementi della pagina, e lo sono anche le materie, piccole nella vista iniziale: ci si arriva e ci si torna. */
const dipinto = (s: Scritta) => s.l === 4 || (s.l === 3 && s.x.d > 2);
const raggi = (P: Posa, c: Corpi, vie: Raggi['vie']): { raggi: Raggi } => ({ raggi: { vie, rm: c.rm, nomi: P.scritte.filter(dipinto).map((s) => { const [x, y, w] = posto(s, c.rm); return { r: s.righe, x, y, w, lato: s.lato, k: s.l === 3 ? s.x.t ?? s.x.k : undefined }; }) } });
const scritte = new WeakMap<Posa, ReturnType<typeof traccia>>();
const traccia_ = (P: Posa, c: Corpi, X: Nodo) => scritte.get(P) ?? scritte.set(P, traccia({ ...P, scritte: P.scritte.filter((s) => !dipinto(s)) }, c, X)).get(P)!;
const cornice = (P: Posa): R4 => [P.x0, P.y0, P.w, P.h];
/** Fa i conti di una mappa e, se si sta per aprire, la dipinge già. */
export async function prepara(R: Nodo, X: Nodo, m: Misure, fretta: number) {
  await anticipa(R, X, m, fretta);
  if (fretta < 2) return;
  tingi(X);
  const { P, c } = conto(R, X, m) as Conto<Posa>;
  await dipingiPrima(P, raggi(P, c, traccia_(P, c, X).vie()), cornice(P), m.W, m.H);
}

export function raggiera(scena: HTMLElement, R: Nodo, op: { centro?: Nodo; fino?: number; quando(n?: Nodo): void }): Vista {
  let centro = op.centro ?? R, F!: Vista, segnato: Nodo | undefined;
  let smetti = () => {}, segna = () => {};
  const apri = () => {
    const X = centro, fino = X.d ? 9 : op.fino ?? 9;
    tingi(X);
    F = mondo(scena, 'raggiera', ({ f, W, H }): Disegno => {
      smetti();
      const { P, c } = conto(R, X, { W, H, fino }) as Conto<Posa>, { x0, y0, w, h } = P, posti: Disegno['posti'] = new Map(), T = traccia_(P, c, X);
      f.innerHTML = T.html;
      const S = strati(f, P, () => raggi(P, c, T.vie()), cornice(P), W, H);
      smetti = S.smetti;
      // Un nome dipinto diventa un elemento quando ci si passa sopra o lo si tocca.
      const eco = new Map<Nodo, HTMLElement>();
      const nomi = P.scritte.filter(dipinto).map((s) => {
        const [a, b, l, g] = posto(s, c.rm), { x } = s;
        return { q: [a - x0, b - y0, l, g] as R4, v: s.l === 4, x, link: !!x.href && (s.l === 4 || x.d < 3), e: () => {
          let e = eco.get(x);
          if (e) return e;
          e = crea(x.href && s.l === 4 ? 'a' : 'span', `${s.l === 4 ? 'v' : 'rm'} eco${s.lato < 0 ? ' sx' : ''}`, s.righe.join('\n'), f, `left:${n1(a - x0)}px;top:${n1(b - y0)}px;--k:${x.t ?? x.k}${s.l === 3 ? `;font-size:${n1(c.rm)}px` : ''}`);
          e.dataset.n = chiave(x);
          if (e instanceof HTMLAnchorElement) { e.href = x.href!; e.tabIndex = -1; if (x.lingua) Object.assign(e, { target: '_blank', rel: 'noopener', hreflang: x.lingua }); }
          eco.set(x, e);
          return e;
        } };
      });
      for (const [x, [a, b, e, g]] of P.gruppi) posti.set(x, { q: [a - x0, b - y0, e, g], s: x.d === 2 ? 1 : undefined });
      segna = () => {
        f.querySelectorAll('.segnato').forEach((e) => e.classList.remove('segnato'));
        if (segnato) (nomi.find((n) => n.x === segnato)?.e() ?? f.querySelector(`[data-n="${CSS.escape(chiave(segnato))}"]`))?.classList.add('segnato');
      };
      segna();
      return { w, h, posti, massimo: MASSIMO, dipingi: S.muovi, nomi, rm: c.rm };
    }, (n) => op.quando(n ?? X));
  };
  const ferma = () => { F.ferma(); smetti(); };
  apri();
  return {
    vai(n, subito, quello) {
      const nuovo = n ?? R;
      segnato = quello;
      if (nuovo === centro) { segna(); return F.vai(undefined, subito); }
      ferma();
      centro = nuovo;
      apri();
    },
    ingrandisci: (k) => F.ingrandisci(k), scorri: (x, y) => F.scorri(x, y), ferma, prova: () => F.prova(),
  };
}
