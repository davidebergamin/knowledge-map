// Mette insieme le viste di una pagina: legge l'indirizzo, disegna, e tiene in pari testata, piede e indirizzo.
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
const scena = $('#scena'), piede = $('#piede'), viste = document.querySelector<HTMLElement>('.viste');
type Nome = 'albero' | 'strada' | 'tempo';

function scriviPiede(briciole: [string, string][], titolo: string, testo: string, azioni: [string, string, string?][] = [], su?: string) {
  const nuovo = document.createDocumentFragment();
  if (su) { const a = crea('a', 'su'); a.href = su; a.setAttribute('aria-label', t.indietro); a.innerHTML = '<svg viewBox="0 0 256 256" aria-hidden="true"><path d="M224 128a8 8 0 0 1-8 8H59l59 58a8 8 0 0 1-12 12l-72-72a8 8 0 0 1 0-12l72-72a8 8 0 0 1 12 12l-59 58h157a8 8 0 0 1 8 8Z" stroke="currentColor" stroke-width="12"/></svg>'; nuovo.append(a); }
  const d = crea('div', 'parole');
  if (briciole.length) { const n = crea('nav', 'briciole', '', d); n.setAttribute('aria-label', t.dove); briciole.forEach(([b, h]) => { crea('a', '', b, n).href = h; }); }
  crea('h1', '', titolo, d);
  crea('p', '', testo, d);
  nuovo.append(d);
  if (azioni.length) { const z = crea('div', 'azioni'); for (const [n, h, l] of azioni) { const a = crea('a', '', n, z); a.href = h; if (l) Object.assign(a, { target: '_blank', rel: 'noopener', hreflang: l }); } nuovo.append(z); }
  piede.replaceChildren(nuovo);
}
const elenco = (v: string[], quanti: number) => (v.length > quanti ? `${v.slice(0, quanti).join(', ')}…` : `${v.join(', ')}.`);
const zoom = (A: () => Albero | undefined) => document.querySelectorAll<HTMLElement>('[data-zoom]').forEach((b) => { b.onclick = () => A()?.ingrandisci(Number(b.dataset.zoom)); });
/** Un clic semplice su un collegamento interno: gli altri (nuova scheda, eccetera) restano al browser. */
const nostro = (e: MouseEvent) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return undefined;
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
  return a && !a.target && a.origin === location.origin ? a : undefined;
};
const altraLingua = () => { const a = document.querySelector<HTMLAnchorElement>('.lingua'); if (a) a.href = (LINGUA === 'it' ? `/en${location.pathname}` : location.pathname.replace(/^\/en/, '')) + location.hash; };

function paginaInizio(M: DatoInizio) {
  const R = daInizio(M, t.mappa);
  const parla = (n: Nodo) => {
    const p = antenati(n);
    if (!n.d) scriviPiede([], t.mappa, t.piedeInizio);
    else if (n.d === 1) scriviPiede([[t.inizio, via('/')]], n.n, `${t.materie(n.f.length)}: ${elenco(n.f.map((f) => f.n), 12)}`, [], via('/'));
    else scriviPiede([[t.inizio, via('/')], [p[1].n, p[1].href!]], p[2].n, `${t.rami(p[2].f.length)}: ${elenco(p[2].f.map((f) => f.n), 9)}`, [[t.apri(p[2].n), p[2].href!]], p[1].href);
  };
  const quale = () => R.f.find((a) => a.id === decodeURIComponent(location.hash.slice(1))) ?? R;
  let detto = R;
  const A = albero(scena, R, {
    inizio: true,
    quando(n) { detto = n; parla(n); history.replaceState(null, '', n.d ? antenati(n)[1].href! : via('/')); altraLingua(); },
    sopra: (n) => parla(n ?? detto),
  });
  zoom(() => A);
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
  const area: [string, string] = [D.a, via(`/#${D.aid}`)], tutte: [string, string] = [t.inizio, via('/')];

  function leggi(): { v: Nome; n: Nodo; segna?: Nodo } {
    const [, , uno] = location.pathname.slice(LINGUA === 'en' ? 3 : 0).split('/'), h = decodeURIComponent(location.hash.slice(1));
    if (uno === 'percorso' || uno === 'tempo') return { v: uno === 'tempo' ? 'tempo' : 'strada', n: V.find((x) => x.id === h) ?? R };
    if (uno) {
      const n = V.find((x) => x.id === uno) ?? R, segna = h ? n.f.find((r) => r.id === h) ?? n.f.flatMap((r) => r.f).find((c) => c.id === h) : undefined;
      return { v: 'albero', n, segna };
    }
    return { v: 'albero', n: R.f.find((r) => r.id === h) ?? V.find((x) => x.id === h) ?? R };
  }
  const conta = (n: Nodo) => n.f.filter((f) => !f.grigio).reduce((s, f) => s + (f.f.length ? f.f.length : 1), 0);

  function parla(n: Nodo) {
    if (vista !== 'albero') {
      const x = n.d === 2 ? n : undefined, dritto = matchMedia('(hover: hover)').matches && innerWidth >= 900;
      if (vista === 'strada') {
        const s = x && G!.tutti(x.i!), altre = x?.a!.pr?.filter((p) => typeof p !== 'number').map((p) => (p as string[]).slice(0, 2)) ?? [];
        scriviPiede([tutte, area, [D.n, base]], x ? x.n : t.titoloStrada(D.n), x ? [s!.size ? t.servono(s!.size) : altre.length ? '' : t.subito, altre.length ? t.daAltre(altre.slice(0, 4).map(([a, b]) => `${a} (${b})`).join(', ')) : ''].filter(Boolean).join(' ') : dritto ? t.piedeStrada : t.piedeStradaDito, [], scelto === undefined ? base : `${base}percorso/`);
      } else scriviPiede([tutte, area, [D.n, base]], x ? x.n : t.titoloTempo(D.n), x?.a!.t ? `${periodo(x.a!.t)}.${x.a!.p.length ? ` ${elenco(x.a!.p.map(([p]) => p), 6)}` : ''}` : D.vere ? t.piedeTempoVero : t.piedeTempoStima, [], scelto === undefined ? base : `${base}tempo/`);
      return;
    }
    const p = antenati(n), arg = p[2], q = arg ?? p[1] ?? R;
    const briciole = [tutte, area, ...p.slice(0, p.indexOf(q)).map((x): [string, string] => [x.n, x.href ?? base])];
    if (q === R) {
      const w = wiki(D.w), azioni: [string, string, string?][] = [];
      if (D.persone) azioni.push([t.lePersone, `${base}persone/`]);
      if (w) azioni.push([t.wikipedia, w.href, w.lingua]);
      scriviPiede(briciole, D.n, t.dentro(R.f.length, V.length, V.reduce((s, x) => s + conta(x), 0)), azioni, area[1]);
    } else if (!arg) scriviPiede(briciole, q.n, `${t.argomenti(q.f.length)}: ${elenco(q.f.map((f) => f.n), 9)}`, [], base);
    else {
      const w = wiki(arg.a!.w), azioni: [string, string, string?][] = [];
      if (G) azioni.push([t.cosaServe, `${base}percorso/#${arg.id}`]);
      if (w) azioni.push([t.wikipedia, w.href, w.lingua]);
      scriviPiede(briciole, arg.n, `${elenco(arg.f.filter((f) => !f.grigio).map((f) => f.n), 7)}`, azioni, arg.su!.href);
    }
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
    const op = { scelto: () => scelto, sopra: (i?: number) => parla(i === undefined ? detto : V[i]) };
    if (v === 'albero') {
      if (cambia) A = albero(scena, R, { inizio: false, quando(m) { detto = m; history.replaceState(null, '', m.d ? m.href! : base); parla(m); intesta(m); }, sopra: (m) => parla(m ?? detto) });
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
  zoom(() => A);
  tutto(true);
  return { su: () => { const a = piede.querySelector<HTMLAnchorElement>('.su'); if (!a) return; const u = new URL(a.href); if (mio(u.pathname)) vaiA(u.pathname + u.hash); else location.href = a.href; }, A: () => A, R, V };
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
    const R = daElenco(D as DatoElenco), A = albero(scena, R, { inizio: false, quando() {}, sopra() {} });
    A.vai(R);
    P = { su: () => { piede.querySelector<HTMLAnchorElement>('.su')?.click(); }, A: () => A, R };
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
