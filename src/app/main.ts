// Mette insieme le viste: legge l'indirizzo, disegna, e tiene in pari testata e indirizzo.
// Dopo la prima pagina non se ne caricano altre: si scaricano solo i dati, così il passaggio da una materia all'altra è un movimento solo.
import type { DatoDisciplina, DatoInizio } from '../lib/dati';
import { impronta } from '../lib/impronta';
import { PERCORSO, TAPPE, TESTI, altra, numero, via as in_lingua } from '../lib/lingua';
import { anteprima } from './anteprima';
import { crea, piccolo, type Vista } from './mondo';
import type { Trovati } from './calcola';
import { anticipa, ricorda } from './conti';
import { LINGUA, antenati, chiave, daDisciplina, daInizio, legami, quanti, via, wiki, type Legami, type Nodo } from './nodi';
import { comincia, passaggio } from './passaggio';
import { prepara as preparaMappa, raggiera } from './raggiera';
import { strada } from './strada';
import { prepara as preparaTela, tela } from './tela';
import { slug } from '../lib/slug';
import { FORME, type Forma } from './forme';
import { COMUNI, grafo, quante, type Centro, type Grafo } from './grafo-dati';
import { disegnaGrafo, type VistaGrafo } from './grafo';

const t = TESTI[LINGUA];
const $ = <E extends HTMLElement>(s: string) => document.querySelector<E>(s)!;
const scena = $('#scena'), dove = $('#dove'), viste = $('.viste'), scelta = $('.forma'), menu = $<HTMLSelectElement>('.forma select');
type Nome = 'albero' | 'strada';

/** Le visualizzazioni oltre alla raggiera, e come si chiamano nell'indirizzo. Il grafo è di tutto il sapere: è lo stesso da qualunque materia ci si arrivi. */
type Modo = Forma | 'grafo' | 'grafo3d';
const MODI: Modo[] = [...FORME, 'grafo', 'grafo3d'];
const INGLESI: Record<Modo, string> = { fibre: 'fibres', atlante: 'atlas', metro: 'metro', grafo: 'graph', grafo3d: 'graph-3d' };
const domanda = (f: Modo | undefined, lingua = LINGUA) => (!f ? '' : lingua === 'it' ? `?vista=${f === 'grafo3d' ? 'grafo-3d' : f}` : `?view=${INGLESI[f]}`);
/** La visualizzazione sta nell'indirizzo, dopo il punto interrogativo; senza niente è la raggiera. */
const modoDi = (u: URL | Location = location): Modo | undefined => { const q = new URLSearchParams(u.search), v = (q.get('view') ?? q.get('vista'))?.replace('grafo-3d', 'grafo3d'); return MODI.find((f) => f === v || INGLESI[f] === v); };
const eGrafo = (m?: Modo): m is 'grafo' | 'grafo3d' => m === 'grafo' || m === 'grafo3d';
const formaDi = (u?: URL): Forma | undefined => { const m = modoDi(u); return eGrafo(m) ? undefined : m; };
/** Lo stesso indirizzo in un'altra visualizzazione. */
const in_ = (h: string, f: Modo | null = modoDi() ?? null) => {
  let u = new URL(h, location.href);
  // Nel grafo l'indirizzo è uno solo: quello che sta al centro viene dopo il cancelletto, «#/materia/argomento/idea», o «#/materia+materia» per confrontarne due.
  const era = eGrafo(modoDi(u)) || u.hash.startsWith('#/');
  if (f && eGrafo(f) && !era) { const { d, uno, h: x } = pezzi(u), a = uno === PERCORSO[LINGUA] ? [x] : [uno, uno && x]; u = new URL(via(d ? `/#/${[d, ...a].filter(Boolean).join('/')}` : `/${u.hash}`), location.href); }
  if (!(f && eGrafo(f)) && u.hash.startsWith('#/')) { const [m, a, i] = u.hash.slice(2).split('/'); u = new URL(via(`/${m.split('+')[0]}/${a ? `${a}/` : ''}${i ? `#${i}` : ''}`), location.href); }
  if (!(f && eGrafo(f)) && Object.values(COMUNI).includes(u.hash.slice(1))) u.hash = '';
  u.search = domanda(f ?? undefined); return u;
};

/** In testata: i rami da cui si passa, dove siamo, e cosa si può aprire da qui. */
function scriviDove(passi: [string, string][], titolo: string, { nota = '', azioni = [], muto = false }: { nota?: string; azioni?: [string, string, string?][]; muto?: boolean } = {}) {
  const nuovo = document.createDocumentFragment();
  if (passi.length) { const n = crea('nav', 'briciole'); n.setAttribute('aria-label', t.dove); passi.forEach(([b, h]) => { crea('a', '', b, n).href = h; }); nuovo.append(n); }
  nuovo.append(crea('h1', muto ? 'muto' : '', titolo));
  if (nota) nuovo.append(crea('p', '', nota));
  for (const [n, h, l] of azioni) { const a = crea('a', 'altro', n); a.href = h; if (l) Object.assign(a, { target: '_blank', rel: 'noopener', hreflang: l }); nuovo.append(a); }
  dove.replaceChildren(nuovo);
}
/** In alto: quante cose contiene quello che sta al centro. */
function scriviNumeri(cose: ReturnType<typeof quanti>) {
  $('#numeri').replaceChildren(...cose.filter(([, n]) => n).map(([cosa, n]) => {
    const e = document.createElement('li');
    crea('b', '', numero(n, LINGUA), e); e.append(` ${t.conta[cosa][n === 1 ? 0 : 1]}`);
    return e;
  }));
}
/** Un clic semplice su un collegamento interno, nella stessa lingua: gli altri (nuova scheda, eccetera) restano al browser. */
const nostro = (e: MouseEvent) => {
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return undefined;
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href]');
  return a && !a.target && a.origin === location.origin && !a.classList.contains('lingua') ? a : undefined;
};
/** `h`: questa pagina nell'altra lingua. */
const altraLingua = (h: string) => { const a = document.querySelector<HTMLAnchorElement>('.lingua'); const l = altra(LINGUA), [p, c] = in_lingua(l, h).split('#'); if (a) a.href = p + domanda(modoDi(), l) + (c ? `#${c}` : ''); };
/** L'indirizzo a pezzi, senza la lingua: disciplina, argomento, e quello dopo il cancelletto. */
const pezzi = (u: URL | Location = location) => { const [, d = '', uno = ''] = u.pathname.slice(LINGUA === 'en' ? 3 : 0).split('/'); return { d, uno, h: decodeURIComponent(u.hash.slice(1)) }; };

/** Vale anche l'indirizzo dell'altra lingua: quelli inglesi di una volta erano in italiano. */
const suo = (x: Nodo, id: string) => !!id && (x.id === id || x.o === id);

interface Pagina {
  R?: Nodo; V?: Nodo[];
  /** Quale disegno chiede l'indirizzo di adesso: se non cambia, ci si sposta e basta. */
  quale(): string;
  mostra(subito: boolean): void;
  /** Fa i conti del disegno di un indirizzo prima che serva. */
  prepara(u: URL, fretta: number): Promise<void>;
  /** Dove si andrà probabilmente da qui. */
  prossimi(): string[];
  /** Dove porta Esc. */
  indietro(): string | undefined;
  A(): Vista | VistaGrafo | undefined;
  chiudi(): void;
  /** La pagina di Wikipedia di un nome del disegno. */
  voce(e: HTMLElement): { href: string; lingua: string } | undefined;
}
const esterna = (e: HTMLElement) => (e instanceof HTMLAnchorElement && e.target ? { href: e.href, lingua: e.hreflang } : undefined);
/** La testata cambia con la pagina: colore, e i pulsanti delle viste quando ce ne sono due. */
function vesti(tipo: 'inizio' | 'disciplina', colore?: string, conViste = false) {
  document.body.dataset.tipo = scena.dataset.tipo = tipo;
  if (colore) document.documentElement.style.setProperty('--k', colore); else document.documentElement.style.removeProperty('--k');
  viste.hidden = !conViste;
  menu.value = modoDi() ?? 'raggiera';
}

/** Quanto sarà grande la scena con quella testata: sul telefono i pulsanti delle viste le tolgono una riga. */
function spazio(tipo: string, conViste: boolean) {
  const b = document.body.dataset, prima = [b.tipo, viste.hidden] as const;
  b.tipo = tipo; viste.hidden = !conViste;
  const m = { W: scena.clientWidth, H: scena.clientHeight };
  b.tipo = prima[0]; viste.hidden = prima[1];
  return m;
}

function paginaInizio(M: DatoInizio): Pagina {
  const R = daInizio(M, t.mappa);
  const parla = (n: Nodo) => (n.d ? scriviDove([[t.mappa, via('/')], ...(n.d > 1 ? [[antenati(n)[1].n, antenati(n)[1].href!]] : []) as [string, string][]], n.d > 1 ? antenati(n)[2].n : n.n) : scriviDove([], t.mappa, { muto: true }));
  const chi = (u?: URL) => R.f.find((a) => suo(a, pezzi(u).h)) ?? R;
  let detto = R, A: Vista | undefined, forma: Forma | undefined;
  return {
    R, A: () => A, quale: () => `${formaDi() ?? ''} ${chi().id}`, voce: esterna,
    prepara(u, fretta) { const X = chi(u), altra = formaDi(u); if (altra) return preparaTela(R, X, { ...spazio('inizio', false), forma: altra }, fretta); return preparaMappa(R, X, { ...spazio('inizio', false), fino: X.d ? 9 : 3 }, fretta); },
    mostra(subito) {
      detto = chi();
      if (A && forma !== formaDi()) { A.ferma(); A = undefined; }
      if (!A) {
        forma = formaDi(); vesti('inizio'); delete document.body.dataset.vista; scelta.hidden = false;
        A = forma ? tela(scena, R, forma, { centro: detto, quando: (n) => parla(n ?? detto) }) : raggiera(scena, R, { centro: detto, fino: 3, quando: parla });
      } else A.vai(detto.d ? detto : undefined, subito);
      document.title = t.titoloHome;
      parla(detto); scriviNumeri(quanti(detto)); altraLingua(`/${detto.o ? `#${detto.o}` : ''}`);
    },
    indietro: () => (detto.d ? via('/') : undefined),
    prossimi: () => (detto.d ? detto.f.map((x) => x.href!) : []),
    chiudi() { A?.ferma(); A = undefined; },
  };
}

/** Sotto ai numeri del grafo: le due domande su tutto il sapere, o con quale materia confrontare quella al centro. */
function scriviDomande(G: Grafo, c: Centro) {
  const riga = document.querySelector<HTMLElement>('#domande') ?? Object.assign(crea('nav'), { id: 'domande' }), g = t.grafo;
  if (!riga.isConnected) $('#numeri').after(riga);
  const p = (s: string) => crea('p', '', s);
  if (c.che === 'tutto' || c.che === 'area' || c.che === 'comuni') {
    const l = ([[g.materie, { che: 'tutto' }], [g.comuni, { che: 'comuni' }]] as [string, Centro][]).map(([n, x]) => { const a = crea('a', '', n); a.href = in_(G.href(x)).href; if (x.che === (c.che === 'area' ? 'tutto' : c.che)) a.setAttribute('aria-current', 'page'); return a; });
    riga.replaceChildren(...l, p(c.che === 'comuni' ? g.comeComuni : g.comeMaterie));
  } else if (c.che === 'materia' || c.che === 'coppia') {
    const s = crea('select'), n = new Map(G.legami[c.m].map((x) => [x.m, x.n])), due = c.che === 'coppia' ? c.n : undefined;
    s.setAttribute('aria-label', g.con); s.add(new Option(g.con, '', due === undefined, due === undefined));
    G.D.m.map((x, m) => ({ m, x: x[0], n: n.get(m) ?? 0 })).filter((x) => x.m !== c.m).sort((a, b) => b.n - a.n || a.x.localeCompare(b.x, LINGUA)).forEach((x) => s.add(new Option(`${x.x} (${x.n})`, String(x.m), false, x.m === due)));
    s.addEventListener('change', () => vai(s.value ? G.hrefCoppia(c.m, Number(s.value)) : G.href({ che: 'materia', m: c.m })));
    riga.replaceChildren(s, ...(due !== undefined && G.poco(c.m, due) ? [p(g.niente(G.D.m[c.m][0], G.D.m[due][0], G.D.m[G.ponte(c.m, due)][0]))] : due === undefined ? [p(g.comeMaterie)] : G.traDue(c.m, due).length > quante(piccolo(innerWidth, innerHeight)) ? [p(g.note)] : []));
  } else riga.remove();
}
function paginaGrafo(G: Grafo): Pagina {
  let A: VistaGrafo | undefined, qui: Centro = { che: 'tutto' }, turno = 0, pronto: [string, Centro] | undefined;
  const dopo = (u?: URL) => pezzi(u).h;
  const area = (m: number): [string, string] => [G.D.a[G.D.m[m][2]][0], G.href({ che: 'area', a: G.D.m[m][2] })], materia = (m: number): [string, string] => [G.D.m[m][0], G.href({ che: 'materia', m })];
  const passi = (c: Centro): [string, string][] => (c.che === 'tutto' || c.che === 'comuni' ? [] : c.che === 'area' ? [[t.mappa, via('/')]] : c.che === 'materia' ? [area(c.m)] : [area(c.m), materia(c.m)]);
  function conta(c: Centro): Parameters<typeof scriviNumeri>[0] {
    switch (c.che) {
      case 'tutto': case 'comuni': return [['materie', G.D.m.length], ['idee', G.D.q]];
      case 'area': return [['materie', G.D.m.filter((m) => m[2] === c.a).length]];
      case 'materia': return [['idee', G.D.m[c.m][5]], ['legate', G.legami[c.m].length]];
      case 'coppia': return [['idee', G.traDue(c.m, c.n).length]];
      case 'argomento': return [['idee', G.L.get(c.m)!.i.filter((x) => x[3].includes(c.t)).length]];
      case 'idea': { const { t: T, i } = G.L.get(c.m)!, x = i[c.i][3]; return [['materie', new Set(x.map((q) => T[q][2])).size], ['argomenti', x.length]]; }
    }
  }
  function disegna(c: Centro, subito: boolean) {
    qui = c;
    const w = G.voce(c), titolo = G.titolo(c);
    if (!A) { vesti('inizio'); delete document.body.dataset.vista; scelta.hidden = false; }
    menu.value = modoDi()!;
    scriviDove(passi(c), titolo || t.mappa, { muto: !titolo, azioni: w ? [[t.wikipedia, w.href, w.lingua]] : [] });
    scriviNumeri(conta(c)); scriviDomande(G, c);
    document.title = titolo ? t.titolo(titolo) : t.titoloHome;
    altraLingua(`/${G.posto(c) ? `#${G.posto(c, true)}` : ''}`);
    (A ??= disegnaGrafo(scena)).vai((tel) => G.scena(c, tel), modoDi() === 'grafo3d', subito);
  }
  return {
    A: () => A, quale: () => 'grafo', prossimi: () => [],
    async prepara(u) { const d = dopo(u), c = await G.centro(d); pronto = [d, c]; },
    mostra(subito) {
      const io = ++turno, d = dopo();
      if (pronto?.[0] === d) return disegna(pronto[1], subito && !A);
      G.centro(d).then((c) => { if (io === turno) disegna(c, false); }, (e) => { console.error(e); location.reload(); });
    },
    indietro: () => passi(qui).at(-1)?.[1] ?? (qui.che === 'comuni' ? via('/') : undefined),
    chiudi() { turno++; A?.ferma(); A = undefined; document.querySelector('#domande')?.remove(); },
    voce: (e) => A?.punto(e)?.w,
  };
}

const livelli = (D: DatoDisciplina) => D.tappe!.map((s) => (LINGUA === 'en' ? TAPPE[s] : s));
function paginaDisciplina(D: DatoDisciplina, di: number): Pagina {
  const { R, argomenti: V } = daDisciplina(D);
  const base = via(`/${D.id}/`), inStrada = `${base}${PERCORSO[LINGUA]}/`, G: Legami | undefined = D.tappe && legami(V);
  /** Le posizioni del cammino pesano di più: si scaricano solo se serve. */
  let cammini: Promise<void> | undefined;
  let vista: Nome | undefined, forma: Forma | undefined, A: Vista | undefined, scelto: number | undefined, detto: Nodo = R;
  const tappa = (n: Nodo) => { const s = D.tappe![n.a!.s!]; return LINGUA === 'en' ? TAPPE[s] : s; };
  const area: [string, string] = [D.a, via(`/#${D.aid}`)];

  function leggi(u?: URL): { v: Nome; n: Nodo; segna?: Nodo } {
    const { uno, h } = pezzi(u);
    if (uno === PERCORSO[LINGUA]) return { v: D.tappe ? 'strada' : 'albero', n: V.find((x) => suo(x, h)) ?? R };
    if (uno) {
      const n = V.find((x) => x.id === uno) ?? R, segna = h ? n.f.find((r) => r.id === h) ?? n.f.flatMap((r) => r.f).find((c) => c.id === h) : undefined;
      return { v: 'albero', n, segna };
    }
    return { v: 'albero', n: R.f.find((r) => suo(r, h)) ?? V.find((x) => suo(x, h)) ?? R };
  }
  const qui = () => (vista === 'albero' ? base : inStrada);
  function parla(n: Nodo) {
    const p = antenati(n), arg = p[2], q = arg ?? p[1] ?? R, w = wiki(q === R ? D.w : arg?.a!.w), azioni: [string, string, string?][] = [];
    if (w && vista === 'albero') azioni.push([t.wikipedia, w.href, w.lingua]);
    scriviDove(q === R ? [area] : p.slice(0, p.indexOf(q)).map((x) => [x.n, x.d ? x.href! : qui()]), q.n, { azioni, nota: vista === 'strada' && arg ? tappa(arg) : '' });
  }
  function intesta(n: Nodo) {
    document.title = vista === 'strada' ? t.titoloPercorso(D.n) : t.titolo(n.d ? n.n : D.n);
    // Passando da una vista all'altra si resta sullo stesso argomento.
    const x = n.d === 2 ? n : n.d > 2 ? antenati(n)[2] : undefined;
    viste.querySelectorAll<HTMLAnchorElement>('a').forEach((a) => {
      const v = a.dataset.v as Nome;
      if (v === vista) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      a.href = v === 'albero' ? (x ? x.href! : base) : `${inStrada}${x ? `#${x.id}` : ''}`;
    });
    altraLingua(`/${D.o}/${vista === 'strada' ? `${PERCORSO[altra(LINGUA)]}/${x ? `#${x.o}` : ''}` : x ? `${x.o}/` : n.d ? `#${n.o}` : ''}`);
  }
  return {
    R, V, A: () => A,
    async prepara(u, fretta) {
      const { v, n } = leggi(u), m = spazio('disciplina', !!D.tappe), altra = formaDi(u);
      if (v === 'strada') { await (cammini ??= trovate(D.id, 'strada').then((T) => { if (T?.di === di) ricorda(R, T.T); })); return anticipa(R, R, { ...m, livelli: livelli(D) }, fretta); }
      return altra ? preparaTela(R, n, { ...m, forma: altra }, fretta, D.tappe && livelli(D)) : preparaMappa(R, n, { ...m, fino: 9 }, fretta);
    },
    quale() { const { v, n } = leggi(); return v === 'strada' ? v : `${formaDi() ?? v} ${chiave(n)}`; },
    mostra(subito) {
      const { v, n, segna } = leggi(), altra = v === 'albero' ? formaDi() : undefined, cambia = v !== vista || altra !== forma;
      detto = n;
      if (cambia) A?.ferma();
      vista = v; forma = altra;
      scelto = v !== 'albero' && n.d === 2 ? n.i : undefined;
      if (cambia) {
        vesti('disciplina', D.k, !!D.tappe);
        document.body.dataset.vista = v; scelta.hidden = v !== 'albero';
        // Muovendosi sulla mappa la testata dice su che ramo si è.
        const quando = (m: Nodo = R) => parla(m);
        A = altra ? tela(scena, R, altra, { centro: n, livelli: D.tappe && livelli(D), quando: (m) => parla(m ?? detto) }) : v === 'albero' ? raggiera(scena, R, { centro: n, quando }) : strada(scena, livelli(D), R, V, G!, { scelto: () => scelto, quando });
      }
      if (!cambia || n.d) A!.vai(n.d ? n : undefined, subito || cambia, segna);
      parla(n); intesta(n); scriviNumeri(quanti(n));
    },
    /** Un passo indietro, senza uscire dalla vista. */
    indietro: () => (vista !== 'albero' ? (scelto === undefined ? base : qui()) : detto.d > 1 ? antenati(detto)[detto.d > 2 ? 2 : 1].href! : detto.d ? base : area[1]),
    prossimi: () => (detto.d || !D.tappe ? [] : [vista === 'albero' ? inStrada : base]),
    chiudi() { A?.ferma(); A = undefined; vista = undefined; },
    voce(e) {
      if (vista === 'strada' && e.classList.contains('nodo')) return undefined; // lì passando si accende la strada
      const id = e instanceof HTMLAnchorElement && !e.target ? V.find((x) => x.href === e.getAttribute('href')) : undefined;
      return id ? wiki(id.a!.w) : esterna(e);
    },
  };
}

// ——— Da una pagina all'altra ———
const GRAFO = '*';
/** Quali dati chiede un indirizzo: una materia, l'inizio, o il grafo. */
const fonte = (u: URL | Location = location) => (eGrafo(modoDi(u)) ? GRAFO : pezzi(u).d);
const pagine = new Map<string, Promise<Pagina>>();
const scarica = (d: string, n: string) => fetch(via(d ? `/${d}/${n}.json` : `/${n}.json`)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))));
/** Le posizioni trovate quando si è pubblicato. In prova non ci sono: il disegno si calcola qui. `di`: di quali dati sono. */
async function trovate(d: string, n: string): Promise<{ di: number; T: Trovati } | undefined> {
  if (import.meta.env.DEV) return undefined;
  try { const { di, ...T } = JSON.parse(await scarica(d, `${n}-${piccolo(innerWidth, innerHeight) ? 't' : 'c'}`)); return { di, T }; } catch { return undefined; }
}
/** I dati si scaricano una volta sola; tornando su una materia il suo disegno è già pronto. */
function carica(d: string) {
  let p = pagine.get(d);
  if (!p && d === GRAFO) { p = grafo().then(paginaGrafo); p.catch(() => pagine.delete(d)); pagine.set(d, p); }
  if (!p) {
    const pose = trovate(d, 'pose');
    p = scarica(d, 'albero').then(async (testo) => {
      const D = JSON.parse(testo), di = impronta(testo), x = d ? paginaDisciplina(D, di) : paginaInizio(D), T = await pose;
      if (T?.di === di) ricorda(x.R!, T.T);
      return x;
    });
    p.catch(() => pagine.delete(d));
    pagine.set(d, p);
  }
  return p;
}
let pagina: Pagina, materia = '', disegnato = '', indirizzo = '';
const carta = anteprima(scena, (e) => pagina?.voce(e));

/** Quando ci si ferma, i disegni probabili si preparano in sottofondo. Sul telefono no: costano batteria e dati. */
async function sottofondo() {
  const qui = indirizzo, fermo = () => qui !== location.href;
  await new Promise((r) => setTimeout(r, 1200));
  if (matchMedia('(pointer: coarse)').matches || fermo()) return;
  for (const h of pagina.prossimi()) {
    const u = in_(h);
    await carica(fonte(u)).then((p) => p.prepara(u, 0)).catch(() => {});
    if (fermo()) return;
  }
}
async function segui() {
  carta.via();
  const d = fonte(), a = location.href;
  if (d === materia && pagina.quale() === disegnato) { pagina.mostra(false); indirizzo = a; return; }
  let nuova: Pagina | undefined;
  try {
    await passaggio(scena, indirizzo, a, () => {
      if (nuova !== pagina) pagina.chiudi();
      pagina = nuova!; materia = d;
      pagina.mostra(true);
      disegnato = pagina.quale(); indirizzo = a;
      sottofondo();
    }, carica(d).then((x) => { nuova = x; return x.prepara(new URL(a), 2); }));
  } catch (e) { console.error(e); location.reload(); }
}
function vai(h: string) {
  const u = in_(h);
  if (u.href !== location.href) history.pushState(null, '', u.href);
  segui();
}

async function parti() {
  const d = fonte();
  [pagina] = await Promise.all([carica(d), document.fonts.load("600 16px 'Gabarito Variable'").catch(() => {})]);
  await pagina.prepara(new URL(location.href), 2);
  document.querySelector('.testo')?.remove();
  pagina.mostra(true);
  materia = d; disegnato = pagina.quale(); indirizzo = location.href;
  comincia(scena);
  sottofondo();
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('a') ? null : (e.target as HTMLElement).closest<HTMLElement>('.passo');
    if (b) return vai(pagina.V![Number(b.dataset.i)].href!);
    const a = nostro(e);
    if (a) { e.preventDefault(); vai(a.href); }
  });
  menu.addEventListener('change', () => { history.pushState(null, '', in_(location.href, menu.value === 'raggiera' ? null : menu.value as Modo)); segui(); });
  addEventListener('popstate', segui);
  // Fermandosi su un nome si prepara già il suo disegno.
  let attesa = 0;
  const forse = (a?: HTMLAnchorElement | null) => {
    clearTimeout(attesa);
    if (!a?.href || a.target || a.origin !== location.origin || a.classList.contains('lingua')) return;
    attesa = window.setTimeout(() => { const u = in_(a.href); carica(fonte(u)).then((p) => p.prepara(u, 1)).catch(() => {}); }, 120);
  };
  scena.addEventListener('sopra', (e) => forse((e as CustomEvent<HTMLAnchorElement | undefined>).detail));
  document.querySelector('header')!.addEventListener('pointerover', (e) => forse((e.target as HTMLElement).closest('a')));
  const su = () => { const h = pagina.indietro(); if (h) vai(h); };
  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') su();
    const v = ({ ArrowUp: [0, -0.15], ArrowDown: [0, 0.15], ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], PageUp: [0, -0.85], PageDown: [0, 0.85], Home: [0, -999], End: [0, 999] } as Record<string, [number, number]>)[e.key];
    if (v) { e.preventDefault(); pagina.A()?.scorri(...v); }
    if (e.key === '+' || e.key === '-') pagina.A()?.ingrandisci(e.key === '+' ? 1.6 : 1 / 1.6);
  });
  (window as unknown as { prova: unknown }).prova = { su, A: () => pagina.A(), get R() { return pagina.R; }, get V() { return pagina.V; } };
  document.documentElement.classList.add('pronta');
}
// Se i dati non arrivano resta l'elenco dei nomi, che è già nella pagina.
parti().catch((e) => { console.error(e); document.documentElement.classList.remove('js'); });
