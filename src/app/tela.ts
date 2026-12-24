// Fibre, atlante e metropolitana: disegni dipinti su una tela (strati.ts). Zoom, dita e passaggi sono quelli della carta (mondo.ts).
import type { Misure } from './calcola';
import { anticipa, conto } from './conti';
import { piano, type Figura, type Forma, type Gruppo, type P2, type R4 } from './forme';
import { crea, mondo, type Disegno, type Vista } from './mondo';
import { chiave, tingi, type Nodo } from './nodi';
import { pittore, type Vivo } from './pittori';
import { dividi } from './posa';
import { corpoCentro } from './raggiera';
import { MASSIMO, dipingiPrima, strati } from './strati';

/** Fa i conti di un disegno e, se si sta per aprire, lo dipinge già. */
export async function prepara(R: Nodo, X: Nodo, m: Misure & { forma: Forma }, fretta: number, livelli?: string[]) {
  await anticipa(R, X, m, fretta);
  if (fretta < 2) return;
  tingi(X);
  const G = conto(R, X, m).P as Figura;
  await dipingiPrima(G, { X, G, livelli }, G.box, m.W, m.H);
}

/** Un disegno su tela. Come nella raggiera, quello che si apre diventa il centro di un disegno suo, e si vede intero. */
export function tela(scena: HTMLElement, R: Nodo, forma: Forma, op: { centro?: Nodo; livelli?: string[]; quando(n?: Nodo): void }): Vista {
  let centro = op.centro ?? R, F = apri(scena, R, centro, forma, op);
  return {
    vai(n, subito, segna) { const X = n ?? R; if (X !== centro) { F.ferma(); F = apri(scena, R, (centro = X), forma, op); } F.vai(undefined, subito, segna); },
    ingrandisci: (k) => F.ingrandisci(k), scorri: (x, y) => F.scorri(x, y), ferma: () => F.ferma(), prova: () => F.prova(),
  };
}
function apri(scena: HTMLElement, R: Nodo, X: Nodo, forma: Forma, op: { livelli?: string[]; quando(n?: Nodo): void }): Vista {
  tingi(X);
  const dove = new Map<Nodo, Vivo>();
  let segnato: Vivo | undefined, passa: Vivo | undefined, ridipingi = () => {}, smetti = () => {};
  const F = mondo(scena, 'tela', ({ f, W, H }): Disegno => {
    smetti();
    const G = conto(R, X, { W, H, forma }).P as Figura, [x0, y0, w, h] = G.box;
    const p = piano(X), T = pittore(G, p, op.livelli);
    if (!dove.size) {
      for (const r of p.rami) dove.set(r.x, { r: r.i });
      for (const a of p.arg) dove.set(a.x, { r: a.su, a: a.i });
      if (p.livelli > 2) p.foglie.forEach((x, i) => dove.set(x, { r: p.di[i][0], a: p.di[i][1], f: i }));
    }
    const S = strati(f, G, () => ({ X, G, livelli: op.livelli }), G.box, W, H, () => passa ?? segnato);
    ridipingi = S.ridipingi; smetti = S.smetti;
    // Sopra alle tele ci sono gli stessi nomi, trasparenti: per la tastiera, per chi ascolta la pagina, per l'anteprima e per i passaggi.
    const eco = new Map<string, HTMLAnchorElement>();
    const nome = (x: Nodo, chi: string, [a, b, c, d]: R4) => {
      const e = crea('a', x.d < 3 ? 'nodo' : 'v', x.n, f, `left:${a - x0}px;top:${b - y0}px;width:${c}px;height:${d}px;--k:${x.t ?? x.k}`);
      if (x.href) e.href = x.href;
      e.dataset.n = chiave(x); e.dataset.chi = chi;
      if (x.lingua) Object.assign(e, { target: '_blank', rel: 'noopener', hreflang: x.lingua });
      if (x.d > 2) e.tabIndex = -1;
      eco.set(chi, e);
      return e;
    };
    const { q, w: cw } = T.centro as { q: P2; w: number }, righe = dividi(X.n, 3), cuore = crea('h2', 'radice', righe.join('\n'), f, `left:${q[0] - cw / 2 - x0}px;top:${q[1] - cw / 2 - y0}px;width:${cw}px;height:${cw}px;font-size:${corpoCentro(righe, cw)}px`);
    cuore.dataset.n = chiave(X);
    const posti: Disegno['posti'] = new Map();
    const metti = (o: Gruppo, chi: string, ramo: boolean) => { const z = T.zona(o, ramo); nome(o.x, chi, z); posti.set(o.x, { q: [z[0] - x0, z[1] - y0, z[2], z[3]], s: ramo ? undefined : T.corpo / 13 }); };
    p.rami.forEach((r) => metti(r, `r${r.i}`, true)); p.arg.forEach((a) => metti(a, `a${a.i}`, false));
    const trova = (v?: Vivo) => (!v ? undefined : v.f !== undefined ? eco.get(`f${v.f}`) ?? nome(p.foglie[v.f], `f${v.f}`, T.posto(v.f)) : eco.get(v.a !== undefined ? `a${v.a}` : `r${v.r}`));
    return {
      w, h, posti, massimo: MASSIMO,
      dipingi: S.muovi,
      sotto: (cx, cy, k, minuto) => trova(T.sotto(cx + x0, cy + y0, k, minuto)),
      accendi(e) { const v = e?.dataset.chi, i = Number(v?.slice(1)), x = !v ? undefined : v[0] === 'r' ? p.rami[i].x : v[0] === 'a' ? p.arg[i].x : p.foglie[i]; const nuovo = x && dove.get(x); if (nuovo !== passa) { passa = nuovo; ridipingi(); } },
    };
  }, (n) => op.quando(n ?? X));
  return {
    ...F,
    ferma() { F.ferma(); smetti(); },
    vai(n, subito, segna) { passa = undefined; const v = segna && dove.get(segna); segnato = v || undefined; F.vai(n, subito); ridipingi(); },
  };
}
