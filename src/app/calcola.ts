// I conti di un disegno: dove va ogni nome. Girano nella pagina o, meglio, fuori: vedi conti.ts.
import { cammino, type Cammino } from './cammino';
import { figura, type Figura, type Forma } from './forme';
import { misura, tra } from './misure';
import { elenco, legami, tingi, type Nodo } from './nodi';
import { corpi, posa, type Corpi, type Posa } from './posa';

/** `livelli`: i nomi dei livelli, per «Dalle basi all'avanzato». `fino`: l'ultimo livello che si disegna nella mappa. `forma`: una delle altre visualizzazioni. */
export interface Misure { W: number; H: number; fino?: number; livelli?: string[]; forma?: Forma }
export interface Conto<T = Posa | Cammino | Figura> { P: T; c: Corpi }
export function calcola(X: Nodo, { W, H, fino = 9, livelli, forma: altra }: Misure): Conto {
  if (altra) return { P: figura(X, altra, W, H), c: {} as Corpi };
  const forma = tra(W / H, 0.5, 2.3), c = corpi(X, W, H, fino);
  if (!livelli) return { c, P: posa(X, c, forma, fino) };
  c.d2 *= 1.6; // qui conta leggere subito gli argomenti
  const V = elenco(X).filter((x) => x.d === 2), { prima, dopo } = legami(V);
  return { c, P: cammino(X, V, prima, dopo, livelli.length, c, forma, livelli.map((s) => misura(s, 1, 700))) };
}

/** Tra la pagina e fuori i nodi viaggiano come numeri: il loro posto nell'elenco. `di` dice come si traducono. */
type Traduci = (x: never) => unknown;
export function traduci({ P, c }: Conto, di: Traduci): Conto {
  const x = di as (x: unknown) => Nodo, scritte = (S: Posa['scritte']) => S.map((s) => ({ ...s, x: x(s.x) }));
  if ('forma' in P && typeof P.forma === 'string') return { c, P: P as Figura }; // solo numeri: niente da tradurre
  if ('scritte' in P) return { c, P: { ...P, scritte: scritte(P.scritte), gruppi: new Map([...P.gruppi].map(([n, r]) => [x(n), r])) } };
  // Dei fiori serve solo quello che si disegna.
  return { c, P: { ...P, soli: P.soli.map(x), legami: P.legami.map((l) => ({ ...l, a: x(l.a), da: l.da === undefined ? undefined : x(l.da) })), fermate: P.fermate.map((f) => ({ ...f, x: x(f.x), rett: [], fiore: { scritte: scritte(f.fiore.scritte), fili: f.fiore.fili } as typeof f.fiore })) } };
}

export interface Lettera { X: Nodo; m: Misure }
/** Il carattere della pagina, da caricare anche fuori, e una parola di prova: se non è larga uguale, i conti si fanno nella pagina. */
export interface Carattere { facce: { src: string; weight: string; unicodeRange: string }[]; prova: [string, number, number][] }
export const prepara = (X: Nodo, m: Misure) => { tingi(X); const E = new Map(elenco(X).map((x, i) => [x, i])); return traduci(calcola(X, m), (x: Nodo) => E.get(x)); };
