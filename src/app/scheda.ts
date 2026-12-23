// La scheda di un argomento, di fianco alla mappa: cosa serve prima, il suo ramo tutto aperto, cosa viene dopo.
import type { DatoDisciplina } from '../lib/dati';
import { TESTI } from '../lib/lingua';
import { crea } from './foglio';
import { LINGUA, GRIGIO, antenati, wiki, type Nodo } from './nodi';
import type { Legami } from './strada';
import { periodo } from './tempo';

const t = TESTI[LINGUA];
export function scheda(D: DatoDisciplina, x: Nodo, G: Legami | undefined, vista: 'strada' | 'tempo', scegli: (i: number) => void) {
  const s = crea('aside', 'scheda');
  s.style.setProperty('--k', D.k);
  s.setAttribute('aria-label', x.n);
  const chiudi = crea('button', 'chiudi', '×', s);
  chiudi.type = 'button'; chiudi.setAttribute('aria-label', t.chiudi);
  crea('p', 'briciole', antenati(x).slice(0, -1).map((n) => n.n).join(' › '), s);
  crea('h2', '', x.n, s).tabIndex = -1;
  if (vista === 'tempo' && x.a!.t) crea('p', 'quando', periodo(x.a!.t) + (D.vere ? '' : ` (${t.stima})`), s);
  const azioni = crea('div', 'azioni', '', s), w = wiki(x.a!.w);
  crea('a', '', t.apriAlbero, azioni).href = x.href!;
  if (w) Object.assign(crea('a', '', t.wikipedia, azioni), { href: w.href, target: '_blank', rel: 'noopener', hreflang: w.lingua });
  const gruppo = (titolo: string, voci: Nodo[], altre: [string, string, string][] = []) => {
    if (!voci.length && !altre.length) return;
    crea('h3', '', titolo, s);
    const p = crea('div', 'pillole', '', s);
    for (const v of voci) { const b = crea('button', '', v.n, p); b.type = 'button'; b.onclick = () => scegli(v.i!); }
    for (const [n, d, h] of altre) { const a = crea('a', '', n, p); a.href = h; crea('small', '', d, a); }
  };
  if (G && vista === 'strada') {
    const altre = (x.a!.pr ?? []).filter((p): p is [string, string, string] => typeof p !== 'number');
    if (!G.prima[x.i!].length && !altre.length) crea('p', 'subito', t.subito, s);
    gruppo(t.servePrima, G.prima[x.i!], altre);
  }
  crea('h3', '', t.contiene, s);
  const ul = crea('ul', 'ramo', '', s);
  for (const r of x.f) {
    const li = crea('li', '', '', ul);
    if (r.grigio) li.style.setProperty('--k', GRIGIO);
    crea('b', '', r.n, li);
    const u = crea('ul', '', '', li);
    for (const c of r.f) {
      const l = crea('li', '', '', u);
      if (!c.href) { crea('span', '', c.n, l); continue; }
      const a = crea('a', '', c.n, l);
      a.href = c.href;
      if (c.lingua) Object.assign(a, { target: '_blank', rel: 'noopener', hreflang: c.lingua });
    }
  }
  if (G && vista === 'strada') gruppo(t.poi, G.dopo[x.i!]);
  return s;
}
