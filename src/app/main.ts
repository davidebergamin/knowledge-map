// Mette insieme le viste di una pagina: legge l'indirizzo, disegna, e tiene in pari testata e indirizzo.
import type { DatoDisciplina, DatoInizio } from '../lib/dati';
import { TESTI } from '../lib/lingua';
import { albero, type Albero } from './albero';
import { crea, type Vista } from './foglio';
import { LINGUA, antenati, daDisciplina, daElenco, daInizio, via, wiki, type DatoElenco, type Nodo } from './nodi';
import { scheda } from './scheda';
import { legami, strada, type Legami } from './strada';
import { periodo, tempo } from './tempo';

const t = TESTI[LINGUA];
const $ = <E extends HTMLElement>(s: string) => document.querySelector<E>(s)!;
const scena = $('#scena'), dove = $('#dove'), viste = document.querySelector<HTMLElement>('.viste');
type Nome = 'albero' | 'strada' | 'tempo';

/** In testata: i rami da cui si passa, dove siamo, e cosa si può aprire da qui. */
function scriviDove(passi: [string, string][], titolo: string, { nota = '', azioni = [], muto = false }: { nota?: string; azioni?: [string, string, string?][]; muto?: boolean } = {}) {
  const nuovo = document.createDocumentFragment();
  if (passi.length) { const n = crea('nav', 'briciole'); n.setAttribute('aria-label', t.dove); passi.forEach(([b, h]) => { crea('a', '', b, n).href = h; }); nuovo.append(n); }
  nuovo.append(crea('h1', muto ? 'muto' : '', titolo));
  if (nota) nuovo.append(crea('p', '', nota));
  for (const [n, h, l] of azioni) { const a = crea('a', 'altro', n); a.href = h; if (l) Object.assign(a, { target: '_blank', rel: 'noopener', hreflang: l }); nuovo.append(a); }
  dove.replaceChildren(nuovo);
}
/** Un clic semplice su un collegamento interno: gli altri (nuova scheda, eccetera) restano al browser. */
const nostro = (e: MouseEvent) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return undefined;
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
  return a && !a.target && a.origin === location.origin ? a : undefined;
};
const altraLingua = () => { const a = document.querySelector<HTMLAnchorElement>('.lingua'); if (a) a.href = (LINGUA === 'it' ? `/en${location.pathname}` : location.pathname.replace(/^\/en/, '')) + location.hash; };

function paginaInizio(M: DatoInizio) {
  const R = daInizio(M, t.mappa);
  const parla = (n: Nodo) => (n.d ? scriviDove([], antenati(n)[1].n) : scriviDove([], t.mappa, { muto: true }));
  const quale = () => R.f.find((a) => a.id === decodeURIComponent(location.hash.slice(1))) ?? R;
  let detto = R;
  const A = albero(scena, R, {
    inizio: true,
    quando(n) { detto = n; parla(n); history.replaceState(null, '', n.d ? antenati(n)[1].href! : via('/')); altraLingua(); },
  });
  const vai = (subito = false) => { detto = quale(); A.vai(detto, subito); parla(detto); altraLingua(); };
  document.addEventListener('click', (e) => {
    const a = nostro(e);
    if (!a || a.pathname !== via('/') || a.closest('.cerca')) return;
    e.preventDefault();
    const h = a.hash || '';
    if (h !== location.hash) history.pushState(null, '', via('/') + h);
    vai();
  });
  addEventListener('popstate', () => vai()); addEventListener('hashchange', () => vai());
  vai(!location.hash);
  return { su: () => { if (detto.d) { history.pushState(null, '', detto.d > 1 ? antenati(detto)[1].href! : via('/')); vai(); } }, A: () => A, R };
}

function paginaDisciplina(D: DatoDisciplina) {
  const { R, argomenti: V } = daDisciplina(D, t.persone);
  const base = via(`/${D.id}/`), G: Legami | undefined = D.tappe && legami(V);
  let vista: Nome | undefined, A: Albero | undefined, B: Vista | undefined, scelto: number | undefined, detto: Nodo = R, foglia: HTMLElement | undefined;
  const area: [string, string] = [D.a, via(`/#${D.aid}`)];

  function leggi(): { v: Nome; n: Nodo; segna?: Nodo } {
    const [, , uno] = location.pathname.slice(LINGUA === 'en' ? 3 : 0).split('/'), h = decodeURIComponent(location.hash.slice(1));
    if (uno === 'percorso' || uno === 'tempo') return { v: uno === 'tempo' ? 'tempo' : 'strada', n: V.find((x) => x.id === h) ?? R };
    if (uno) {
      const n = V.find((x) => x.id === uno) ?? R, segna = h ? n.f.find((r) => r.id === h) ?? n.f.flatMap((r) => r.f).find((c) => c.id === h) : undefined;
      return { v: 'albero', n, segna };
    }
    return { v: 'albero', n: R.f.find((r) => r.id === h) ?? V.find((x) => x.id === h) ?? R };
  }
  /** Dove porta Esc: un passo indietro, senza uscire dalla vista. */
  const indietro = () => (vista !== 'albero' ? (scelto === undefined ? base : qui()) : detto.d > 1 ? antenati(detto)[detto.d > 2 ? 2 : 1].href! : detto.d ? base : area[1]);
  const qui = () => (vista === 'albero' ? base : `${base}${vista === 'strada' ? 'percorso' : 'tempo'}/`);
  function parla(n: Nodo) {
    const p = antenati(n), arg = p[2], q = arg ?? p[1] ?? R, w = wiki(q === R ? D.w : arg?.a!.w), azioni: [string, string, string?][] = [];
    if (q === R && D.persone && vista === 'albero') azioni.push([t.lePersone, `${base}persone/`]);
    if (w && vista === 'albero') azioni.push([t.wikipedia, w.href, w.lingua]);
    scriviDove(q === R ? [area] : p.slice(0, p.indexOf(q)).map((x) => [x.n, x.d ? x.href! : qui()]), q.n, { azioni, nota: vista === 'tempo' && !D.vere && q === R ? t.dateStimate : '' });
  }
  function intesta(n: Nodo) {
    document.title = vista === 'strada' ? t.titoloPercorso(D.n) : vista === 'tempo' ? t.titoloTempo(D.n) : t.titolo(n.d ? n.n : D.n);
    // Passando da una vista all'altra si resta sullo stesso argomento.
    const x = n.d === 2 ? n : n.d > 2 ? antenati(n)[2] : undefined;
    viste?.querySelectorAll<HTMLAnchorElement>('a').forEach((a) => {
      const v = a.dataset.v as Nome;
      if (v === vista) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      a.href = v === 'albero' ? (x ? x.href! : base) : `${base}${v === 'strada' ? 'percorso' : 'tempo'}/${x ? `#${x.id}` : ''}`;
    });
    altraLingua();
  }
  function apriScheda(muto: boolean) {
    const x = scelto === undefined ? undefined : V[scelto], prima = foglia;
    foglia = undefined;
    if (x && vista !== 'albero') {
      foglia = scheda(D, x, G, vista as 'strada' | 'tempo', (i) => vaiA(`${base}${vista === 'strada' ? 'percorso' : 'tempo'}/#${V[i].id}`));
      if (prima || muto) foglia.classList.add('ferma');
      foglia.querySelector<HTMLElement>('.chiudi')!.onclick = () => vaiA(`${base}${vista === 'strada' ? 'percorso' : 'tempo'}/`);
      scena.append(foglia);
      if (!muto) foglia.querySelector('h2')!.focus({ preventScroll: true });
    }
    prima?.remove();
  }
  function tutto(subito = false) {
    const { v, n, segna } = leggi();
    detto = n;
    const cambia = v !== vista;
    if (cambia) { A?.ferma(); B?.ferma(); A = undefined; B = undefined; foglia = undefined; }
    vista = v;
    document.body.dataset.vista = v;
    scelto = v !== 'albero' && n.d === 2 ? n.i : undefined;
    const op = { scelto: () => scelto };
    if (v === 'albero') {
      if (cambia) A = albero(scena, R, { inizio: false, quando(m) { detto = m; history.replaceState(null, '', m.d ? m.href! : base); parla(m); intesta(m); } });
      A!.vai(n, subito && !!n.d, segna);
    } else if (cambia) B = v === 'strada' ? strada(scena, D, V, G!, op) : tempo(scena, D, R.f, op);
    else B!.scegli(scelto);
    apriScheda(subito);
    parla(n); intesta(n);
  }
  function vaiA(h: string) {
    if (h !== location.pathname + location.hash) history.pushState(null, '', h);
    const cambia = leggi().v !== vista;
    if (cambia && 'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => tutto());
    else tutto();
  }
  const mio = (p: string) => p === base || (p.startsWith(base) && p !== `${base}persone/`);
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.passo, .barra');
    if (b) return vaiA(`${base}${vista === 'strada' ? 'percorso' : 'tempo'}/${Number(b.dataset.i) === scelto ? '' : `#${V[Number(b.dataset.i)].id}`}`);
    const a = nostro(e);
    if (a && mio(a.pathname)) { e.preventDefault(); return vaiA(a.pathname + a.hash); }
    if (!a && scelto !== undefined && (e.target as HTMLElement).closest('.scorri')) vaiA(`${base}${vista === 'strada' ? 'percorso' : 'tempo'}/`);
  });
  addEventListener('popstate', () => tutto()); addEventListener('hashchange', () => tutto());
  tutto(true);
  return { su: () => { const h = indietro(); if (mio(new URL(h, location.href).pathname)) vaiA(h); else location.href = h; }, A: () => A, R, V };
}

async function parti() {
  const { tipo, dati } = scena.dataset;
  const [D] = await Promise.all([
    tipo === 'elenco' ? JSON.parse($('#dati').textContent!) : fetch(dati!).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))),
    document.fonts.load("600 16px 'Gabarito Variable'").catch(() => {}),
  ]);
  document.querySelector('.testo')?.remove();
  let P: { su(): void; A(): Albero | undefined; R: Nodo };
  if (tipo === 'inizio') P = paginaInizio(D);
  else if (tipo === 'disciplina') P = paginaDisciplina(D);
  else {
    const R = daElenco(D as DatoElenco), A = albero(scena, R, { inizio: false, quando() {} });
    A.vai(R);
    P = { su: () => { [...dove.querySelectorAll<HTMLAnchorElement>('.briciole a')].at(-1)?.click(); }, A: () => A, R };
  }
  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') P.su();
    if (e.key === '+' || e.key === '-') P.A()?.ingrandisci(e.key === '+' ? 1.6 : 1 / 1.6);
  });
  (window as unknown as { prova: unknown }).prova = P;
  document.documentElement.classList.add('pronta');
}
// Se i dati non arrivano resta l'elenco dei nomi, che è già nella pagina.
parti().catch((e) => { console.error(e); document.documentElement.classList.remove('js'); });
