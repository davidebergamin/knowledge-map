// Dove va ogni nome, calcolato una volta sola per ogni misura di schermo. Se si fa in tempo si prepara fuori dalla pagina, così le animazioni non si fermano.
import { calcola, traduci, type Carattere, type Conto, type Lettera, type Misure } from './calcola';
import { misura } from './misure';
import { chiave, elenco, type Nodo } from './nodi';
export type { Conto } from './calcola';

const fatti = new WeakMap<Nodo, Map<string, Conto>>();
const di = (R: Nodo) => fatti.get(R) ?? fatti.set(R, new Map()).get(R)!;
const quale = (X: Nodo, { W, H, livelli, forma }: Misure) => `${forma ?? ''} ${livelli ? 'strada' : chiave(X)} ${W}x${H}`;
/** Il conto già pronto, o fatto adesso. `R`: la radice; `X`: quello che sta al centro. */
export function conto(R: Nodo, X: Nodo, m: Misure): Conto {
  const D = di(R), k = quale(X, m), c = D.get(k) ?? calcola(X, m);
  D.set(k, c);
  return c;
}

let aiuto: Promise<Worker | undefined> | undefined;
function chiama(): Promise<Worker | undefined> {
  return (aiuto ??= new Promise((ok) => {
    try {
      const facce: Carattere['facce'] = [];
      for (const f of document.styleSheets) for (const r of f.cssRules) if (r instanceof CSSFontFaceRule && /Gabarito/.test(r.style.getPropertyValue('font-family'))) {
        const p = (n: string) => r.style.getPropertyValue(n), src = p('src').replace(/url\("?([^")]+)"?\)/g, (_, u) => `url("${new URL(u, f.href ?? location.href)}")`);
        facce.push({ src, weight: p('font-weight'), unicodeRange: p('unicode-range') });
      }
      const w = new Worker(new URL('./fuori.ts', import.meta.url), { type: 'module' });
      w.onerror = () => ok(undefined);
      w.onmessage = ({ data }) => { if (data) ok(w); else { w.terminate(); ok(undefined); } };
      w.postMessage({ facce, prova: ([['Matematica e informatica', 700], ['Equazioni differenziali', 500]] as [string, number][]).map(([s, p]) => [s, p, misura(s, 100, p)]) } satisfies Carattere);
    } catch { ok(undefined); }
  }));
}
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
  if (di(R).has(k)) return Promise.resolve();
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
