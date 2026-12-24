// Dove va ogni nome, calcolato una volta sola per ogni misura di schermo. Se si fa in tempo si prepara fuori dalla pagina, così le animazioni non si fermano.
import { calcola, simile, traduci, type Conto, type Lettera, type Misure, type Trovati } from './calcola';
import { accendi } from './carattere';
import { chiave, elenco, type Nodo } from './nodi';
export type { Conto } from './calcola';

const fatti = new WeakMap<Nodo, Map<string, Conto>>();
const di = (R: Nodo) => fatti.get(R) ?? fatti.set(R, new Map()).get(R)!;
const quale = (X: Nodo, { W, H, livelli, forma }: Misure) => `${forma ?? ''} ${livelli ? 'strada' : chiave(X)} ${W}x${H}`;
const trovati = new WeakMap<Nodo, Trovati>();
/** I disegni interi di questa materia sono già stati trovati quando si è pubblicato: si rimontano in pochi millisecondi. */
export const ricorda = (R: Nodo, T: Trovati) => { trovati.set(R, { ...trovati.get(R), ...T }); };
/** Per un disegno intero già trovato: lo schermo a cui somiglia questo, e le sue scelte. */
function trovato(R: Nodo, X: Nodo, m: Misure) {
  const s = X === R && !m.forma && trovati.has(R) ? simile(m.W, m.H) : undefined, gia = s && trovati.get(R)![`${m.livelli ? 's' : 'm'} ${s.join('x')}`];
  return gia ? { m: { ...m, W: s![0], H: s![1] }, gia } : { m };
}
/** Il conto già pronto, o fatto adesso. `R`: la radice; `X`: quello che sta al centro. */
export function conto(R: Nodo, X: Nodo, qui: Misure): Conto {
  const { m, gia } = trovato(R, X, qui), D = di(R), k = quale(X, m), c = D.get(k) ?? calcola(X, m, gia);
  D.set(k, c);
  return c;
}

let aiuto: Promise<Worker | undefined> | undefined;
const chiama = () => (aiuto ??= accendi(() => new Worker(new URL('./fuori.ts', import.meta.url), { type: 'module' })));
interface Attesa { k: string; R: Nodo; X: Nodo; m: Misure; fretta: number; fine: () => void; promessa: Promise<void> }
let coda: Attesa[] = [], ora: Attesa | undefined;
async function avanti() {
  if (ora || !coda.length) return;
  const a = (ora = coda.sort((x, y) => x.fretta - y.fretta).pop()!), w = await chiama();
  if (!w) { ora = undefined; for (const x of [a, ...coda.splice(0)]) x.fine(); return; }
  const chiudi = () => { ora = undefined; a.fine(); avanti(); };
  w.onmessage = ({ data }: MessageEvent<Conto>) => { const E = elenco(a.X); di(a.R).set(a.k, traduci(data, (i: number) => E[i])); chiudi(); };
  w.onerror = () => { aiuto = Promise.resolve(undefined); chiudi(); };
  w.postMessage({ X: a.X, m: a.m } satisfies Lettera);
}
/** Prepara un disegno. `fretta`: 2 serve adesso, 1 è probabile, 0 quando non c'è altro da fare. Di quelli che non servono subito ne resta uno per tipo. */
export function anticipa(R: Nodo, X: Nodo, m: Misure, fretta: number): Promise<void> {
  const k = quale(X, m);
  if (di(R).has(k) || trovato(R, X, m).gia) return Promise.resolve();
  let a = [ora, ...coda].find((x) => x && x.R === R && x.k === k);
  if (!a) {
    let fine = () => {};
    const promessa = new Promise<void>((ok) => { fine = ok; });
    a = { k, R, X, m, fretta, fine, promessa };
    coda = coda.filter((x) => x.fretta === 2 || x.fretta !== fretta || (x.fine(), false));
    coda.push(a);
  }
  a.fretta = Math.max(a.fretta, fretta);
  avanti();
  return a.promessa;
}
