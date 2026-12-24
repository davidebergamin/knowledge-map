// Dove va ogni nome di una mappa concettuale: il nodo aperto al centro, i rami tutto intorno, e ogni ramo che si dirama fino ai concetti.
// Regola: un nome non copre mai un altro nome e un filo non passa mai sopra a un nome.
import { misura, piccolo } from './misure';
import type { Nodo } from './nodi';

/** `tel`: si disegna per lo schermo di un telefono. */
export interface Corpi { d1: number; d2: number; rm: number; v: number; tel?: boolean }
/** Un nome sulla carta: centro, misure, da che lato si apre. `l`: 0 centro, 1 ramo, 2 argomento, 3 ramo minore, 4 concetto. */
export interface Scritta { x: Nodo; l: 0 | 1 | 2 | 3 | 4; cx: number; cy: number; w: number; h: number; righe: string[]; lato: 1 | -1 }
export interface Filo { l: 1 | 2 | 3 | 4; k: string; q: number; p: number[] }
export interface Posa { scritte: Scritta[]; fili: Filo[]; x0: number; y0: number; w: number; h: number; gruppi: Map<Nodo, [number, number, number, number]> }
export type R4 = [number, number, number, number];

/** Un nome lungo su più righe, il più possibile pari. */
export function dividi(s: string, righe: number, minimo = 13): string[] {
  const p = s.split(' ');
  if (righe < 2 || s.length < minimo || p.length < 2) return [s];
  const tagli = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(' '), p.slice(i + 1).join(' ')]).filter(([a]) => !/(^| )(e|and|of|di|della|del|dei|degli|delle|il|la|the|in|a)$/.test(a));
  if (!tagli.length) return [s];
  const largo = (r: string[]) => Math.max(...r.map((x) => misura(x, 1, 700)));
  const [a, b] = tagli.sort((x, y) => largo(x) - largo(y))[0];
  return righe > 2 && b.length > 16 ? [a, ...dividi(b, righe - 1)] : [a, b];
}
const larga = (righe: string[], corpo: number, peso = 700) => Math.max(...righe.map((r) => misura(r, corpo, peso)));

/** Un ramo minore con i suoi concetti a ventaglio. L'origine è dove arriva il filo. */
interface Ventaglio { w: number; su: number; giu: number; scritte: Scritta[]; fili: Filo[]; rett: R4[]; box?: R4 }
function ventaglio(x: Nodo, figli: Nodo[], lato: 1 | -1, c: Corpi, sotto = false): Ventaglio {
  const righe = dividi(x.n, 2, 16), wt = larga(righe, c.rm), ht = righe.length * c.rm * 1.12 + 4, riga = c.v * 1.32, n = figli.length;
  const scritte: Scritta[] = [{ x, l: 3, cx: lato * (5 + wt / 2), cy: 0, w: wt, h: ht, righe, lato }], fili: Filo[] = [], rett: R4[] = [[lato > 0 ? 0 : -wt - 8, -ht / 2, wt + 8, ht]];
  if (!n) return { w: wt + 8, su: ht / 2, giu: ht / 2, scritte, fili, rett };
  if (sotto) {
    // Sul telefono i concetti stanno sotto al loro ramo: in larghezza ci stanno due colonne.
    const wv = Math.max(...figli.map((v) => misura(v.n, c.v, 500))), y0 = ht / 2 + 1;
    figli.forEach((v, i) => {
      const y = y0 + (i + 0.5) * riga, w = misura(v.n, c.v, 500);
      scritte.push({ x: v, l: 4, cx: lato * (25 + w / 2), cy: y, w, h: riga, righe: [v.n], lato });
      fili.push({ l: 4, k: x.t ?? x.k, q: 1, p: [lato * 10, y0, lato * 10, y - 2, lato * 11, y, lato * 21, y] });
    });
    rett.push([lato > 0 ? 6 : -27 - wv, y0, wv + 21, n * riga]);
    return { w: wv + 27, su: ht / 2, giu: y0 + n * riga, scritte, fili, rett };
  }
  const passo = c.v * 2, da = wt + 10, a = da + passo, lunghi = figli.map((v) => misura(v.n, c.v, 500)), wv = Math.max(...lunghi);
  figli.forEach((v, i) => {
    const y = (i - (n - 1) / 2) * riga;
    scritte.push({ x: v, l: 4, cx: lato * (a + 4 + lunghi[i] / 2), cy: y, w: lunghi[i], h: riga, righe: [v.n], lato });
    fili.push({ l: 4, k: x.t ?? x.k, q: 1, p: [lato * da, 0, lato * (da + passo * 0.55), 0, lato * (a - passo * 0.6), y, lato * a, y] });
  });
  const h = Math.max(ht, n * riga) / 2;
  rett.push([lato > 0 ? da : -a - 6 - wv, (-n * riga) / 2, passo + 6 + wv, n * riga]);
  return { w: a + 6 + wv, su: h, giu: h, scritte, fili, rett };
}
export const sposta = (r: R4, x: number, y: number): R4 => [r[0] + x, r[1] + y, r[2], r[3]];
export const muovi = (s: Scritta, x: number, y: number): Scritta => ({ ...s, cx: s.cx + x, cy: s.cy + y });
export const trasla = (f: Filo, x: number, y: number): Filo => ({ ...f, p: f.p.map((v, i) => v + (i % 2 ? y : x)) });
export const tocca = (a: R4, b: R4, m: number) => a[0] < b[0] + b[2] + m && b[0] < a[0] + a[2] + m && a[1] < b[1] + b[3] + m && b[1] < a[1] + a[3] + m;
export const intorno = (R: R4[]): R4 => {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const r of R) { a = Math.min(a, r[0]); b = Math.min(b, r[1]); c = Math.max(c, r[0] + r[2]); d = Math.max(d, r[1] + r[3]); }
  return [a, b, c - a, d - b];
};
/** Il tratto da `x0,y0` a `x1,y1` passa sopra al riquadro, allargato di `m`? */
export function passa(x0: number, y0: number, x1: number, y1: number, r: R4, m: number) {
  let a = 0, b = 1;
  // Si chiama milioni di volte: niente liste, un asse per volta.
  const dx = x1 - x0, i = r[0] - m, f = r[0] + r[2] + m;
  if (Math.abs(dx) < 1e-9) { if (x0 < i || x0 > f) return false; } else {
    const p = (i - x0) / dx, q = (f - x0) / dx;
    a = Math.max(0, Math.min(p, q)); b = Math.min(1, Math.max(p, q));
    if (a > b) return false;
  }
  const dy = y1 - y0, j = r[1] - m, g = r[1] + r[3] + m;
  if (Math.abs(dy) < 1e-9) return y0 >= j && y0 <= g;
  const p = (j - y0) / dy, q = (g - y0) / dy;
  return Math.max(a, Math.min(p, q)) <= Math.min(b, Math.max(p, q));
}
/** I riquadri di un pezzo, a gruppi dentro ai gruppi: se non si tocca il gruppo, non si guarda quello che c'è dentro. */
export interface Fetta { b: R4; da: number; a: number; f?: Fetta[] }
const affetta = (q: Fetta, i: number, x: number, y: number): Fetta => ({ b: sposta(q.b, x, y), da: q.da + i, a: q.a + i, f: q.f?.map((z) => affetta(z, i, x, y)) });
/** C'è un riquadro che va bene a `prova`? Si guardano in ordine, saltando i gruppi per cui `gruppo` dice di no. */
export function trova(q: Fetta, rett: R4[], gruppo: (b: R4) => boolean, prova: (r: R4, i: number) => boolean): boolean {
  if (!gruppo(q.b)) return false;
  if (q.f) { for (const z of q.f) if (trova(z, rett, gruppo, prova)) return true; return false; }
  for (let i = q.da; i < q.a; i++) if (prova(rett[i], i)) return true;
  return false;
}

/** Un nome con tutto quello che ha intorno. L'origine è il centro del nome. */
export interface Fiore { scritte: Scritta[]; fili: Filo[]; rett: R4[]; box: R4; fetta: Fetta; gruppi: [Nodo, R4][] }
const GIRO = Math.PI * 2, VERSI = 36;
/** I gruppi si guardano con un pelo di margine, perché gli arrotondamenti non facciano saltare un riquadro. */
const POCO = 0.01;
const SPOSTA = [0, 0.1, 0.22, 0.36, 0.5, 0.7, 0.9, 1.2, 1.5, 1.9, 2.3, 2.7, 3.1].flatMap((d) => (d ? [d, -d] : [0]));

/** I nomi più importanti sono grandi quanto serve per leggerli quando si vede tutto insieme: si stima da quanto occupano i concetti. */
export function corpi(R: Nodo, W: number, H: number, fino = 9): Corpi {
  let area = 0;
  const g = (x: Nodo) => { const F = x.d < fino ? x.f : []; if (F.length && !F.some((y) => y.d < fino && y.f.length)) area += (Math.max(...F.map((v) => misura(v.n, 13, 500))) + misura(x.n, 17, 700) + 60) * (F.length * 17 + 22); else F.forEach(g); };
  g(R);
  const k = Math.min(1, Math.sqrt((W * H * PIENO) / area)), tra = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  // Sul telefono rami e argomenti occupano più carta: sono quelli che si leggono da lontano. Dove gli argomenti stanno su un livello loro, i rami minori restano piccoli.
  if (piccolo(W, H)) { const rm = R.d ? tra(8 / k, 16, 60) : fino > 3 ? 20 : tra(12 / k, 16, 75); return { tel: true, v: 13, rm, d2: Math.max(rm * 1.2, tra(9 / k, 21, 80)), d1: tra(14 / k, 30, 150) }; }
  return { v: 13, rm: tra(9 / k, 16, 24), d2: tra(12.5 / k, 21, 62), d1: tra(18 / k, 30, 104) };
}
const PIENO = 0.2;

/** Compone un nome con tutto quello che contiene intorno. `forma`: larghezza diviso altezza dello schermo; `fino`: l'ultimo livello che si disegna. */
export function officina(R: Nodo, c: Corpi, forma: number, fino = 9) {
  const figli = (x: Nodo) => (x.d < fino ? x.f : []), altezza = (x: Nodo): number => { const F = figli(x); return F.length ? 1 + Math.max(...F.map(altezza)) : 0; };
  const alta = altezza(R), fatti = new Map<Nodo, Fiore[]>(), ventagli = new Map<Nodo, [Ventaglio, Ventaglio]>();
  const stretto = alta < 3 && forma < 0.9, corpo = [0, c.d1, c.d2, c.rm, c.v];
  const raggio = (() => { const r = dividi(R.n, 3), k = alta > 3 ? c.d1 * 1.15 : alta > 2 ? c.d2 * 1.5 : c.d2 * 1.15; return Math.max(larga(r, k) / 1.62, r.length * k * 0.95, k * 2.1); })();
  const nome = (x: Nodo, l: 1 | 2): Scritta => { const k = corpo[l], righe = dividi(x.n, 2, l === 1 ? 14 : 18); return { x, l, cx: 0, cy: 0, w: larga(righe, k) + k * (x.ic ? 2.75 : 1.3), h: k * (righe.length > 1 ? 2.75 : 1.85), righe, lato: 1 }; };
  const apri = (x: Nodo) => ventagli.get(x) ?? ventagli.set(x, [ventaglio(x, figli(x), 1, c, stretto), ventaglio(x, figli(x), -1, c, stretto)]).get(x)!;

  /** `entra`: da che parte arriva il ramo; `esce`: da che parte se ne va. Lì resta un varco. */
  function fiore(titolo: Scritta, entra: number | undefined, spinta = 0, esce?: number): Fiore {
    const F = figli(titolo.x), n = F.length, io: R4 = [-titolo.w / 2, -titolo.h / 2, titolo.w, titolo.h], sotto = n ? altezza(titolo.x) : 0;
    if (!n) return { scritte: [titolo], fili: [], rett: [io], box: io, fetta: { b: io, da: 0, a: 1 }, gruppi: [] };
    const ultimi = sotto < 3, varco = entra === undefined ? 0 : ultimi ? 0.7 : 0.5, giro = GIRO - varco, aria = c.v * (ultimi ? 0.95 : 1.5), filo = ultimi ? c.v * 0.35 : c.v * 0.75;
    // Sul telefono il giro è più allungato dello schermo, perché i nomi lo riallargano.
    const f = entra === undefined ? forma * (c.tel && forma < 1 ? (ultimi ? 0.4 : 0.7) : 1) : c.tel ? 1 : 1.4;
    // I figli grandi sono già pronti in un certo numero di versi: si sceglie uno di quelli.
    const dritto = (t: number) => (ultimi ? t : (Math.round((t / GIRO) * VERSI) / VERSI) * GIRO);
    // Chi contiene di più ha più posto intorno.
    const figlio = (i: number, t: number): { rett: R4[]; box: R4; fetta: Fetta } => {
      if (ultimi) { const v = apri(F[i])[Math.cos(t) >= 0 ? 0 : 1]; const box = (v.box ??= intorno(v.rett)); return { rett: v.rett, box, fetta: { b: box, da: 0, a: v.rett.length } }; }
      return figlioGrande(F[i], t);
    };
    const S = F.map((_, i) => Math.sqrt(figlio(i, 0).box[2] * figlio(i, 0).box[3])), media = S.reduce((a, b) => a + b, 0) / n, P = S.map((s) => s + media * 0.6), tot = P.reduce((a, b) => a + b, 0);
    const grandi = F.map((_, i) => i).sort((a, b) => S[b] - S[a]), pari = [...F.keys()].filter((i) => !(i % 2)).concat([...F.keys()].filter((i) => i % 2));
    // Quanto conta che il centro stia in mezzo: sul telefono conta di più riempire lo schermo.
    const largo = c.tel ? 1 : 1.6;
    type Messo = { i: number; t: number; x: number; y: number; rett: R4[]; box: R4; fetta: Fetta };
    let meglio: { voto: number; messi: Messo[] } | undefined;
    const voto = (messi: Messo[]) => {
      const [x0, y0, w, h] = intorno([io, ...messi.map((m) => m.box)]);
      return entra === undefined ? Math.max(Math.max(w, largo * Math.max(-x0, x0 + w)) / forma, Math.max(h, largo * Math.max(-y0, y0 + h))) : Math.sqrt(w * h) + Math.max(w / f, h) * 0.5;
    };
    const prove = entra !== undefined ? (ultimi ? 3 : 2) : ultimi ? 12 : 6, corridoi = [entra, esce].filter((a) => a !== undefined).map((a) => [Math.cos(a) * 1e5, Math.sin(a) * 1e5]);
    // Con `riserva` nessuno si mette sulla strada di chi deve ancora arrivare: così c'è sempre posto per tutti.
    for (const riserva of c.tel && !ultimi ? [true] : [false, true]) for (let p = 0; p < prove; p++) for (const ordine of [grandi, pari]) {
      if (meglio && riserva && ultimi) break;
      let a = entra === undefined ? -Math.PI / 2 - ((P[0] / tot) * giro) / 2 + ((p / prove) * GIRO) / n : entra + varco / 2 + ((p - (prove - 1) / 2) / prove) * 0.3;
      const T = P.map((q) => { const l = (q / tot) * giro, t = a + l / 2; a += l; return dritto(entra === undefined ? Math.atan2(Math.sin(t), Math.cos(t) * f ** 0.8) : t); }), messi: Messo[] = [];
      let perso = false;
      for (const i of ordine) {
        let scelto: (Messo & { v: number }) | undefined;
        for (const d of SPOSTA) {
          if (scelto && Math.abs(d) > 0.4) break; // più lontano dal suo posto solo se lì non c'è verso
          const giusto = T[i] + d * (Math.abs(d) > 0.4 ? 1 : Math.min(1, 7 / n)), t = dritto(giusto), dx = Math.cos(t) * (spinta && ultimi ? Math.min(1.3, Math.max(0.85, f)) : 1), dy = Math.sin(t), g = figlio(i, t), passo = Math.max(4, media * 0.04);
          const inizio = spinta || (ultimi ? Math.min(titolo.w / 2 / Math.max(0.01, Math.abs(dx)), titolo.h / 2 / Math.max(0.01, Math.abs(dy))) + c.v * 1.2 : 0);
          // Quanto bisogna spostarsi lungo la direzione perché `q` non tocchi più `w`: si salta lì invece di avanzare a tentoni.
          const salto = (q: R4, w: R4, m: number) => Math.min(dx > 1e-6 ? (w[0] + w[2] + m - q[0]) / dx : dx < -1e-6 ? (w[0] - m - q[0] - q[2]) / dx : Infinity, dy > 1e-6 ? (w[1] + w[3] + m - q[1]) / dy : dy < -1e-6 ? (w[1] - m - q[1] - q[3]) / dy : Infinity) + 0.5;
          let x = 0, y = 0, box = g.box, ok = true, avanti = 0;
          const sul = (X: number, Y: number, m: number) => passa(0, 0, X, Y, box, m) && trova(g.fetta, g.rett, (b) => passa(-x, -y, X - x, Y - y, b, m + POCO), (q) => passa(-x, -y, X - x, Y - y, q, m));
          const urta = (w: R4, m: number) => {
            if (!tocca(box, w, m)) return false;
            // Lo stesso riquadro, visto da `g`.
            const a = w[0] + w[2] + m - x, b = w[0] - m - x, c = w[1] + w[3] + m - y, e = w[1] - m - y;
            return trova(g.fetta, g.rett, (q) => q[0] < a + POCO && b < q[0] + q[2] + POCO && q[1] < c + POCO && e < q[1] + q[3] + POCO, (q) => q[0] + x < w[0] + w[2] + m && w[0] < q[0] + x + q[2] + m && q[1] + y < w[1] + w[3] + m && w[1] < q[1] + y + q[3] + m && ((ok = false), (avanti = Math.max(avanti, salto(sposta(q, x, y), w, m))), true));
          };
          const attesi = riserva ? F.map((_, j) => j).filter((j) => j !== i && !messi.some((m) => m.i === j)).map((j) => [Math.cos(T[j]) * 1e5, Math.sin(T[j]) * 1e5]) : [];
          for (let r = inizio, volte = 0; volte < 900; volte++) {
            x = dx * r; y = dy * r;
            if (scelto && Math.hypot(x / Math.sqrt(f), y * Math.sqrt(f)) + Math.abs(d) * media * 0.3 >= scelto.v) break;
            box = sposta(g.box, x, y); ok = true; avanti = 0;
            urta(io, ultimi ? c.v * 1.2 : c.v * 2.5);
            for (const m of messi) { if (!ok) break; if (tocca(box, m.box, aria)) trova(m.fetta, m.rett, (b) => tocca(box, b, aria + POCO), (w) => urta(w, aria)); }
            // Il filo di ognuno non passa sopra ai nomi: né ai suoi né a quelli degli altri.
            if (ok && !ultimi && trova(g.fetta, g.rett, (b) => passa(-x, -y, 0, 0, b, filo * 0.8 + POCO), (q, w) => w > 0 && passa(-x, -y, 0, 0, q, filo * 0.8))) { ok = false; break; }
            for (const m of messi) { if (!ok) break; if (passa(0, 0, x, y, m.box, filo) && trova(m.fetta, m.rett, (b) => passa(0, 0, x, y, b, filo + POCO), (q) => passa(0, 0, x, y, q, filo))) { ok = false; volte = 900; } }
            if (volte >= 900) break;
            for (const [a, b] of corridoi) if (ok) ok = !sul(a, b, filo * 1.6);
            for (const m of messi) { if (!ok) break; ok = !sul(m.x, m.y, filo); }
            for (const [a, b] of attesi) if (ok) ok = !sul(a, b, filo);
            if (!ok) { r += Math.max(avanti, passo * 0.5, r * 0.02); continue; }
            r += passo;
            scelto = { i, t, x, y, box, fetta: affetta(g.fetta, 0, x, y), rett: g.rett.map((q) => sposta(q, x, y)), v: Math.hypot(x / Math.sqrt(f), y * Math.sqrt(f)) + Math.abs(d) * media * 0.3 };
            break;
          }
        }
        if (!scelto) break;
        messi.push(scelto);
        // Aggiungendo nomi il voto può solo peggiorare: se non può più vincere si smette subito.
        if (meglio && voto(messi) >= meglio.voto) { perso = true; break; }
      }
      if (perso || messi.length < n) continue;
      const v = voto(messi);
      if (!meglio || v < meglio.voto) meglio = { voto: v, messi };
    }
    if (!meglio) throw new Error(`Senza posto: ${titolo.x.n}`);
    const E: Fiore = { scritte: [titolo], fili: [], rett: [io], box: io, fetta: { b: io, da: 0, a: 1 }, gruppi: [] }, fette = [E.fetta];
    for (const { i, t, x, y, rett, fetta } of meglio.messi.sort((a, b) => a.i - b.i)) {
      if (ultimi) {
        const l = Math.cos(t) >= 0 ? 0 : 1, v = apri(F[i])[l], s = l ? -1 : 1, g = Math.min(Math.abs(x) * 0.5, 10 + Math.hypot(x, y) * 0.22);
        // Il filo esce dal centro nella sua direzione e arriva piatto sul nome.
        E.fili.push({ l: 3, k: F[i].t ?? F[i].k, q: 1, p: [0, 0, x * 0.55, y * 0.55, x - s * g, y, x + s * 2, y] }, ...v.fili.map((q) => trasla(q, x, y)));
        E.scritte.push(...v.scritte.map((q) => muovi(q, x, y)));
      } else {
        const g = figlioGrande(F[i], t), o = (i % 2 ? 1 : -1) * filo * 0.9 / Math.hypot(x, y);
        E.fili.push({ l: sotto > 3 ? 1 : 2, k: F[i].t ?? F[i].k, q: F[i].q, p: [0, 0, x * 0.35 - y * o, y * 0.35 + x * o, x * 0.7 + y * o, y * 0.7 - x * o, x, y] }, ...g.fili.map((q) => trasla(q, x, y)));
        E.scritte.push(...g.scritte.map((q) => muovi(q, x, y)));
        E.gruppi.push([F[i], sposta(g.box, x, y)], ...g.gruppi.map(([z, b]): [Nodo, R4] => [z, sposta(b, x, y)]));
      }
      fette.push(affetta(fetta, E.rett.length, 0, 0));
      E.rett.push(...rett);
    }
    E.box = intorno(E.rett);
    E.fetta = { b: E.box, da: 0, a: E.rett.length, f: fette };
    return E;
  }
  /** Un figlio che ha a sua volta dei rami, girato verso il centro: arriva da `t`, quindi il ramo entra dall'altra parte. */
  function figlioGrande(x: Nodo, t: number): Fiore {
    const v = ((Math.round(((t + Math.PI) / GIRO) * VERSI) % VERSI) + VERSI) % VERSI, suoi = fatti.get(x) ?? fatti.set(x, []).get(x)!;
    return (suoi[v] ??= fiore(nome(x, altezza(x) > 2 ? 1 : 2), (v / VERSI) * GIRO));
  }

  return { fiore, nome, raggio, alta, righe: dividi(R.n, 3) };
}

/** Mette ogni cosa al suo posto. */
export function posa(R: Nodo, c: Corpi, forma: number, fino = 9): Posa {
  const { fiore, raggio, alta } = officina(R, c, forma, fino);
  const E = fiore({ x: R, l: 0, cx: 0, cy: 0, w: raggio * 2, h: raggio * 2, righe: dividi(R.n, 3), lato: 1 }, undefined, alta < 3 ? raggio + c.v * 2.4 : raggio);
  // La strada dritta è sempre libera: se una curva sfiora un nome, il filo torna dritto.
  const nomi = E.scritte.map((s): R4 => [s.cx - s.w / 2 + 1, s.cy - s.h / 2 + 2, s.w - 2, s.h - 4]);
  for (const f of E.fili) {
    if (f.l === 4) continue;
    const p = f.p, sta = (r: R4, x: number, y: number, m = 0) => x > r[0] - m && x < r[0] + r[2] + m && y > r[1] - m && y < r[1] + r[3] + m;
    const vicini = nomi.filter((r) => tocca(r, [Math.min(p[0], p[6]), Math.min(p[1], p[7]), Math.abs(p[6] - p[0]), Math.abs(p[7] - p[1])], 40) && !sta(r, p[0], p[1]) && !sta(r, p[6], p[7], 9));
    for (let i = 1; i < 40; i++) {
      const t = i / 40, u = 1 - t, x = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7];
      if (vicini.some((r) => sta(r, x, y))) { const dx = p[6] - p[0], dy = p[7] - p[1]; f.p = [p[0], p[1], p[0] + dx * 0.33, p[1] + dy * 0.33, p[0] + dx * 0.67, p[1] + dy * 0.67, p[6], p[7]]; break; }
    }
  }
  const [x0, y0, w, h] = E.box, o = c.v * 1.4;
  return { scritte: E.scritte, fili: E.fili, gruppi: new Map(E.gruppi), x0: x0 - o, y0: y0 - o, w: w + 2 * o, h: h + 2 * o };
}
