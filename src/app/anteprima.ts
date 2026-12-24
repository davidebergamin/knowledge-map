// L'anteprima di una voce: foto e due righe da Wikipedia. Con il mouse esce fermandosi su un nome, con il dito toccandolo.
import { crea, tra } from './mondo';
import { TESTI } from '../lib/lingua';
import { LINGUA } from './nodi';

interface Pagina { riga: string; testo: string; foto?: { source: string; width: number; height: number } }
const pagine = new Map<string, Promise<Pagina | undefined>>();
/** Le prime frasi, senza formule rotte: poche, perché si leggono al volo. */
function breve(s: string) {
  const pulito = s.replace(/\{\\displaystyle[^\n]*?\}(?=\s|$)/g, '').replace(/\s+/g, ' ').replace(/ ([,.;])/g, '$1').trim();
  let r = '';
  for (const f of pulito.match(/.+?[.!?](?=\s+\p{Lu}|$)|.+$/gu) ?? []) { if (r && r.length + f.length > 260) break; r += f; }
  return r.length > 380 ? `${r.slice(0, 360).replace(/\s+\S*$/, '')}…` : r.trim();
}
function leggi(href: string) {
  const u = new URL(href), chi = u.origin + u.pathname;
  let p = pagine.get(chi);
  if (!p) {
    p = fetch(`${u.origin}/api/rest_v1/page/summary/${encodeURIComponent(decodeURIComponent(u.pathname.slice(6)))}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d) => { const riga = d.type === 'standard' ? d.description ?? '' : ''; return { riga: riga && riga[0].toUpperCase() + riga.slice(1), testo: d.type === 'disambiguation' ? '' : breve(d.extract ?? ''), foto: d.thumbnail }; });
    p.catch(() => pagine.delete(chi));
    pagine.set(chi, p);
  }
  return p.catch(() => undefined);
}

/** `voce` dice qual è la pagina di Wikipedia di un nome del disegno. */
export function anteprima(scena: HTMLElement, voce: (e: HTMLElement) => { href: string; lingua: string } | undefined) {
  let carta: HTMLElement | undefined, attesa = 0, turno = 0;
  const via = () => {
    turno++; clearTimeout(attesa);
    if (!carta) return;
    const c = carta;
    carta = undefined;
    c.classList.add('esce');
    setTimeout(() => c.remove(), 180);
  };
  function metti(e: HTMLElement, w: { href: string; lingua: string }, P: Pagina, dito: boolean) {
    via();
    const c = (carta = crea('aside', `carta${dito ? ' dito' : ''}`, '', document.body, `--k:${e.style.getPropertyValue('--k')}`));
    if (P.foto) {
      const f = crea('img', P.foto.width / P.foto.height > 1.15 && /\.jpe?g$/i.test(P.foto.source.split('?')[0]) ? 'piena' : '', '', c);
      f.alt = ''; f.src = P.foto.source;
      f.onerror = () => f.remove();
    }
    const t = crea('div', '', '', c);
    t.lang = w.lingua;
    crea('h2', '', e.textContent!.replace(/\s+/g, ' ').trim(), t);
    if (P.riga) crea('p', 'riga', P.riga, t);
    if (P.testo) crea('p', '', P.testo, t);
    if (dito) Object.assign(crea('a', '', TESTI[LINGUA].leggi, t), { href: w.href, target: '_blank', rel: 'noopener' });
    else crea('small', '', 'Wikipedia', t);
    if (dito) return;
    // Accanto al nome, dalla parte dove c'è posto; mai sopra al nome.
    const r = e.getBoundingClientRect(), L = c.offsetWidth, A = c.offsetHeight, m = 14, destra = r.right + m + L < innerWidth - 8, sinistra = r.left - m - L > 8;
    const x = destra ? r.right + m : sinistra ? r.left - m - L : tra(r.left + r.width / 2 - L / 2, 8, innerWidth - L - 8);
    const y = destra || sinistra ? r.top + r.height / 2 - A * 0.35 : r.bottom + m + A < innerHeight ? r.bottom + m : r.top - m - A;
    c.style.left = `${x}px`; c.style.top = `${tra(y, 8, innerHeight - A - 8)}px`;
    c.style.setProperty('--da', destra ? '-8px' : sinistra ? '8px' : '0px');
  }
  async function mostra(e: HTMLElement, dito: boolean) {
    const w = voce(e);
    if (!w) return via();
    const io = ++turno, P = await leggi(w.href);
    if (io !== turno || !e.isConnected) return;
    if (P && (P.testo || P.riga)) metti(e, w, P, dito); else if (dito) metti(e, w, { riga: '', testo: '' }, true); else via();
  }
  scena.addEventListener('sopra', (ev) => {
    const e = (ev as CustomEvent<HTMLElement | undefined>).detail;
    if (carta?.classList.contains('dito')) return;
    clearTimeout(attesa);
    if (!e || !voce(e)) return via();
    // Aperta una, passando da un nome all'altro le successive escono prima.
    attesa = window.setTimeout(() => mostra(e, false), carta ? 90 : 260);
    if (carta) turno++;
  });
  // Con il dito la prima cosa che si vuole è sapere che cos'è: la pagina intera si apre da lì.
  scena.addEventListener('toccato', (ev) => {
    const e = ev.target as HTMLElement, w = voce(e);
    if (!w || !(e as HTMLAnchorElement).target) return;
    ev.preventDefault();
    mostra(e, true);
  });
  scena.addEventListener('pointerdown', via); scena.addEventListener('wheel', via, { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && carta) { e.stopImmediatePropagation(); via(); } }, true);
  return { via };
}
