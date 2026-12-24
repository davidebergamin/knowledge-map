// Disegna fibre, atlante e metropolitana su una tela. Zoom, dita e passaggi sono quelli della carta (mondo.ts): qui si dipinge e si dice che nome c'è in un punto.
import { conto } from './conti';
import { CX, CY, larga, largo, piano, scatola, type Atlante, type Fibre, type Figura, type Forma, type Gruppo, type Metro, type P2, type R4 } from './forme';
import { crea, mondo, tra, type Disegno, type Vista } from './mondo';
import { chiave, tingi, type Nodo } from './nodi';
import { corpoCentro } from './raggiera';
import { dividi } from './posa';

const TAU = Math.PI * 2, SCURO = '#101426';
const tinte = new Map<string, string>();
/** Un colore spinto verso un altro. */
function mix(h: string, t: string, a: number) {
  const c = h + t + a;
  let v = tinte.get(c);
  if (!v) { const p = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), x = p(h), y = p(t); tinte.set(c, (v = `#${x.map((n, i) => Math.round(n + (y[i] - n) * a).toString(16).padStart(2, '0')).join('')}`)); }
  return v;
}
const poligono = (c: number[]) => { const p = new Path2D(); for (let i = 0; i < c.length; i += 2) if (i) p.lineTo(c[i], c[i + 1]); else p.moveTo(c[i], c[i + 1]); p.closePath(); return p; };

/** Quello che si accende: un ramo, un suo argomento, un suo concetto. */
interface Vivo { r: number; a?: number; f?: number }
interface Penna { g: CanvasRenderingContext2D; k: number; vede(b: R4): boolean; vicino(x: number, y: number, m: number): boolean; vivo?: Vivo }
/** Una visualizzazione pronta da dipingere. */
interface Pittore {
  dipingi(p: Penna): void;
  /** Che cosa c'è in un punto. `minuto`: anche i concetti, pure se da lì non si leggono. */
  sotto(x: number, y: number, k: number, minuto: boolean): Vivo | undefined;
  /** Dove sta un gruppo: per avvicinarsi, e per l'anteprima. */
  zona(o: Gruppo, ramo: boolean): R4;
  posto(f: number): R4;
  centro: { q: P2; w: number };
  corpo: number;
}
interface Come { peso?: number; al?: CanvasTextAlign; orlo?: number; ang?: number; su?: string }
/** Scrive un nome, con un bordo che lo stacca dal disegno. */
function scrivi(g: CanvasRenderingContext2D, r: string[], x: number, y: number, corpo: number, col: string, { peso = 600, al = 'center', orlo = 0, ang = 0, su = '#fff' }: Come = {}) {
  g.save(); g.translate(x, y); if (ang) g.rotate(ang);
  g.font = `${peso} ${corpo}px 'Gabarito Variable', system-ui, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineJoin = 'round';
  r.forEach((t, i) => { const q = (i - (r.length - 1) / 2) * corpo * 1.05; if (orlo) { g.strokeStyle = su; g.lineWidth = corpo * orlo; g.strokeText(t, 0, q); } g.fillStyle = col; g.fillText(t, 0, q); });
  g.restore();
}
/** Un nome lungo un raggio, sempre dritto da leggere. */
const lungo = (a: number): Come => (Math.cos(a) < 0 ? { al: 'right', ang: a + Math.PI } : { al: 'left', ang: a });
const acceso = (v: Vivo | undefined, r: number, a?: number) => !v || (v.r === r && (v.a === undefined || a === undefined || v.a === a));

function fibre(F: Fibre, p: ReturnType<typeof piano>): Pittore {
  const { foglie, di, arg, sub, rami, livelli } = p, { R0, r0, sx } = F, K = (r: number) => rami[r].x.t!, est = Math.max(...F.arg.map((a) => a.punta)) + Math.max(500, 1150 * (R0 / 5450)), spesso = tra(90 / foglie.length, 0.42, 2.2);
  const vie = F.fili.map((c) => { const q = new Path2D(); q.moveTo(c[0], c[1]); for (let i = 2; i < c.length; i += 6) q.bezierCurveTo(c[i], c[i + 1], c[i + 2], c[i + 3], c[i + 4], c[i + 5]); return q; });
  const tinta = di.map(([r, , s]) => mix(K(r), s % 4 === 2 ? SCURO : '#ffffff', [0.05, 0.38, 0.22, 0.2][s % 4])), fasci = new Map<string, Path2D>();
  tinta.forEach((c, i) => (fasci.get(c) ?? fasci.set(c, new Path2D()).get(c)!).addPath(vie[i]));
  const titolo = dividi(p.X.n, 3), tw = largo(titolo);
  const verso = (q: P2, a: number, d: number): P2 => [q[0] + Math.cos(a) * d, q[1] + Math.sin(a) * d];
  return {
    corpo: 14, centro: { q: [0, 0], w: 2 * r0 * Math.min(sx, 1) },
    dipingi({ g, k, vicino, vivo }) {
      const w = Math.max(1.7, spesso / k), px = 14 * k;
      g.lineCap = 'round'; g.lineWidth = w; g.globalAlpha = vivo ? 0.13 : 0.9;
      for (const [c, q] of fasci) { g.strokeStyle = c; g.stroke(q); }
      if (vivo) {
        const o = vivo.a === undefined ? rami[vivo.r] : arg[vivo.a];
        for (let i = o.a; i < o.b; i++) { const lui = i === vivo.f; g.strokeStyle = tinta[i]; g.globalAlpha = vivo.f !== undefined && !lui ? 0.45 : 1; g.lineWidth = lui ? Math.max(w * 2, 2.2 / k) : w; g.stroke(vie[i]); }
      }
      for (let i = 0; i < foglie.length; i++) {
        const [x, y] = F.punte[i], [r, a] = di[i];
        if (!vicino(x, y, 500)) continue;
        const lui = vivo?.f === i;
        g.globalAlpha = acceso(vivo, r, a) ? 1 : 0.18; g.fillStyle = K(r);
        const s = Math.max(4, 1.1 / k); g.fillRect(x - s, y - s, 2 * s, 2 * s);
        if (px > 4 && livelli > 2) scrivi(g, [foglie[i].n], ...verso([x, y], F.ang[i], 13), 14, lui ? K(r) : '#2b3040', { ...lungo(F.ang[i]), peso: lui ? 800 : 500 });
      }
      if (px > 5 && livelli > 3) for (const s of sub) { const { q, ang } = F.sub[s.i], r = arg[s.su].su; if (!vicino(...q, 300)) continue; g.globalAlpha = acceso(vivo, r, s.su) ? 1 : 0.18; scrivi(g, [s.x.n], ...q, 17, mix(K(r), SCURO, 0.35), { ang: lungo(ang).ang, peso: 700, orlo: 0.35 }); }
      for (const a of arg) { const N = F.arg[a.i], c = tra(12.5 / k, Math.min(30, N.corpo), N.corpo); if (!vicino(...N.q, 1600)) continue; g.globalAlpha = acceso(vivo, a.su, a.i) ? 1 : 0.2; scrivi(g, N.righe, ...N.q, c, mix(K(a.su), SCURO, 0.15), { ...lungo(N.ang), peso: 700 }); }
      for (const r of rami) { const N = F.rami[r.i]; g.globalAlpha = acceso(vivo, r.i) ? 1 : 0.25; scrivi(g, N.righe, ...N.q, tra(17 / k, 60, N.corpo), mix(K(r.i), SCURO, 0.3), { peso: 800, orlo: 0.34 }); }
      g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, r0 * sx, r0, 0, 0, TAU); g.fill();
      scrivi(g, titolo, 0, 0, Math.min((r0 * 1.75 * sx) / tw, (r0 * 1.3) / titolo.length, 30 / k), '#171a24', { peso: 800 });
    },
    sotto(x, y, k, minuto) {
      for (const r of rami) { const N = F.rami[r.i], c = tra(17 / k, 60, N.corpo); if (Math.abs(x - N.q[0]) < (largo(N.righe) * c) / 2 && Math.abs(y - N.q[1]) < N.righe.length * c * 0.55) return { r: r.i }; }
      const r = Math.hypot(x / sx, y);
      if (r < r0 || r > est * 1.1) return undefined;
      const t = Math.atan2(y, x / sx); let m = 0, d = 9;
      F.th.forEach((v, i) => { const e = Math.abs(Math.atan2(Math.sin(t - v), Math.cos(t - v))); if (e < d) { d = e; m = i; } });
      if (d > F.giro * 9) return undefined;
      const [ra, a] = di[m], N = F.arg[a];
      if (r < R0 * 0.42) return { r: ra };
      const oltre = Math.hypot(x, y) - Math.hypot(...F.punte[m]);
      return !minuto || livelli < 3 || oltre > N.lungo + 60 ? { r: ra, a } : { r: ra, a, f: m };
    },
    zona(o, ramo) {
      const P = F.punte.slice(o.a, o.b), capi = (ramo ? arg.filter((a) => a.su === o.i) : [o]).map((a): P2 => { const N = F.arg[a.i]; return verso(N.q, N.ang, largo(N.righe) * (ramo ? N.corpo * 0.5 : 30)); });
      P.push(...capi, F.sub[sub.find((s) => s.a === o.a)!.i].q);
      return scatola(P, ramo ? 200 : 70);
    },
    posto(i) { const q = F.punte[i], e = verso(q, F.ang[i], 13 + larga(foglie[i].n) * 14); return scatola([q, e], 9); },
  };
}

function atlante(F: Atlante, p: ReturnType<typeof piano>): Pittore {
  const { foglie, di, arg, rami, livelli } = p, K = (r: number) => rami[r].x.t!, S = F.S, fine = livelli > 3 ? 1 : 0.35, /** Da che zoom i nomi grandi lasciano il posto ai concetti: mai quando il disegno si vede intero. */ soglia = livelli > 3 ? 3.6 : 8.5, solo = livelli < 3, costa = poligono(F.costa), mare = poligono(F.largo);
  const tR = F.rami.map((t) => poligono(t.c)), tA = F.arg.map((t) => poligono(t.c)), tS = F.sub.map((t) => poligono(t.c)), tF = F.foglie.map((t) => poligono(t.c));
  const chiaro = arg.map((a) => mix(K(a.su), '#ffffff', [0.74, 0.82, 0.68, 0.78, 0.71][(a.i - arg.findIndex((z) => z.su === a.su)) % 5]));
  const prova = document.createElement('canvas').getContext('2d')!, in_ = (b: R4, x: number, y: number) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];
  const corpoMare = (r: number, k: number) => tra(19 / k, 60 * S, F.rami[r].corpo);
  return {
    corpo: 12, centro: { q: [0, 0], w: 700 * S },
    dipingi({ g, k, vede, vicino, vivo }) {
      g.lineJoin = 'round';
      for (const [w, c] of [[300, '#f2f7fb'], [200, '#e6f0f7'], [110, '#d8e7f2'], [40, '#c5dbea']] as [number, string][]) { g.strokeStyle = c; g.lineWidth = w * S; g.stroke(w > 50 ? mare : costa); }
      const da = solo ? 0 : tra((12 * k - soglia) / 2, 0, 1);
      for (const a of arg) if (vede(F.arg[a.i].box)) { g.fillStyle = vivo && acceso(vivo, a.su, a.i) ? mix(K(a.su), '#ffffff', 0.5) : chiaro[a.i]; g.fill(tA[a.i]); }
      if (vivo?.f !== undefined) { g.fillStyle = mix(K(vivo.r), '#ffffff', 0.2); g.fill(tF[vivo.f]); }
      g.strokeStyle = '#fff';
      if (k > 0.32 && !solo) { g.globalAlpha = tra((k - 0.32) * 3, 0, 0.75); g.lineWidth = 1; tF.forEach((t, i) => { if (vede(F.foglie[i].box)) g.stroke(t); }); g.globalAlpha = 1; }
      g.lineWidth = 2.6 * fine; tS.forEach((t, i) => { if (vede(F.sub[i].box)) g.stroke(t); });
      g.lineWidth = 9 * fine; tA.forEach((t, i) => { if (vede(F.arg[i].box)) g.stroke(t); });
      g.lineWidth = 26 * fine; tR.forEach((t, i) => { if (vede(F.rami[i].box)) g.stroke(t); });
      g.lineWidth = Math.max(4 * fine, 1.6 / k); tR.forEach((t, i) => { if (vede(F.rami[i].box)) { g.strokeStyle = K(i); g.stroke(t); } });
      F.rami.forEach((r, i) => scrivi(g, r.righe, r.mare[0], r.mare[1], corpoMare(i, k), K(i), { peso: 800, al: r.mare[2], ang: r.mare[3] }));
      if (!solo) for (let i = 0; i < foglie.length; i++) {
        const q = F.foglie[i].po, r = di[i][0];
        if (!vicino(q.x, q.y, 120)) continue;
        if (da < 1) { const s = Math.max(4.5, 0.8 / k); g.globalAlpha = (1 - da) * 0.55; g.fillStyle = K(r); g.beginPath(); g.arc(q.x, q.y, s, 0, TAU); g.fill(); }
        if (da > 0 && q.corpo * k > 3.6) { g.globalAlpha = da; scrivi(g, q.righe, q.x, q.y, q.corpo, vivo?.f === i ? '#fff' : mix(K(r), SCURO, 0.72)); }
      }
      // I nomi grandi lasciano il posto ai concetti quando ci si avvicina.
      if (da < 1) { g.globalAlpha = 1 - da; for (const a of arg) { const q = F.arg[a.i].po; if (vede(F.arg[a.i].box)) scrivi(g, q.righe, q.x, q.y, Math.min(q.corpo * 0.98, Math.max(30, 14.5 / k)), mix(K(a.su), SCURO, 0.45), { peso: 700, orlo: da < 0.5 ? 0.3 : 0, su: vivo && acceso(vivo, a.su, a.i) ? mix(K(a.su), '#ffffff', 0.5) : chiaro[a.i] }); } }
      g.globalAlpha = 1;
      if (da > 0.4) for (const a of arg) { const [x, y] = F.arg[a.i].eti; if (!vicino(x, y, 300)) continue; const w = larga(a.x.n) * 16 + 18; g.fillStyle = K(a.su); g.beginPath(); g.roundRect(x - w / 2, y - 13, w, 26, 13); g.fill(); scrivi(g, [a.x.n], x, y, 16, '#fff', { peso: 700 }); }
    },
    sotto(x, y, k, minuto) {
      for (const r of rami) { const { mare: [a, b, al, ang], righe } = F.rami[r.i], c = corpoMare(r.i, k), lu = largo(righe) * c, al_ = righe.length * c * 1.1, w = ang ? al_ : lu, sx = al === 'left' ? a : al === 'right' ? a - w : a - w / 2; if (x > sx && x < sx + w && Math.abs(y - b) < (ang ? lu : al_) / 2) return { r: r.i }; }
      if (12 * k > soglia + 1 && !solo) for (const a of arg) { const [ex, ey] = F.arg[a.i].eti; if (Math.abs(x - ex) < larga(a.x.n) * 8 + 9 && Math.abs(y - ey) < 14) return { r: a.su, a: a.i }; }
      const a = arg.find((o) => in_(F.arg[o.i].box, x, y) && prova.isPointInPath(tA[o.i], x, y));
      if (!a) return undefined;
      // Da lontano il nome grande apre il suo argomento, i puntini intorno sono i concetti.
      const q = F.arg[a.i].po, c = Math.min(q.corpo, Math.max(30, 14.5 / k));
      if (!minuto || solo || (12 * k < soglia + 1 && Math.abs(x - q.x) < (largo(q.righe) * c) / 2 && Math.abs(y - q.y) < q.righe.length * c * 0.55)) return { r: a.su, a: a.i };
      for (let i = a.a; i < a.b; i++) if (in_(F.foglie[i].box, x, y) && prova.isPointInPath(tF[i], x, y)) return { r: a.su, a: a.i, f: i };
      return { r: a.su, a: a.i };
    },
    zona: (o, ramo) => { const [x, y, w, h] = (ramo ? F.rami : F.arg)[o.i].box; return [x - 40, y - 40, w + 80, h + 80]; },
    posto: (i) => { const q = F.foglie[i].po, w = largo(q.righe) * q.corpo, h = q.righe.length * q.corpo * 1.1; return [q.x - w / 2, q.y - h / 2, w, h]; },
  };
}

function metro(F: Metro, p: ReturnType<typeof piano>, livelli?: string[]): Pittore {
  const { foglie, di, arg, sub, rami, livelli: gradi } = p, K = (r: number) => rami[r].x.t!, titolo = dividi(p.X.n, 3);
  const vie = F.linee.map(({ p: P, curve }) => { const q = new Path2D(); q.moveTo(...P[0]); for (let i = 1; i < P.length; i++) if (curve[i]) q.arcTo(...P[i], ...P[i + 1], 210); else q.lineTo(...P[i]); return q; });
  const zone = F.zone.map(({ box: [x, y], s }) => { const a = x * CX, b = y * CY, t = 620; return { s, a, b, q: poligono([-a + t, -b, a - t, -b, a, -b + t, a, b - t, a - t, b, -a + t, b, -a, b - t, -a, -b + t]) }; });
  /** Dove sta ogni concetto lungo la sua via locale. */
  const locale = new Map(F.arg.flatMap((a) => a.loc.map((o) => [o.s, o] as const))), alto = (i: number) => { const s = sub[di[i][2]], o = locale.get(s.i)!; return { o, y: o.y + (34 + (i - s.a) * 17) * o.z }; };
  const tratto = (k: number) => tra(7 / k, 20, 78), n = F.nodo, raggio = 250;
  const centro: P2 = n ? [(n.a[0] + n.b[0]) / 2, 0] : [F.box[0] + F.box[2] / 2, F.box[1] + F.box[3] / 2];
  const targa = (r: number) => { const l = F.linee[r]; return { w: (largo(l.righe) + 1.1) * l.corpo, h: (l.righe.length * 1.05 + 0.65) * l.corpo }; };
  return {
    corpo: 13, centro: { q: centro, w: 2 * raggio },
    dipingi({ g, k, vicino, vivo }) {
      const px = 13 * k, w = tratto(k);
      for (const z of zone) { g.fillStyle = z.s ? '#f3f5f9' : '#e6eaf3'; g.fill(z.q); }
      if (livelli) for (const z of zone) { const c = tra(13 / k, 60, 170); scrivi(g, [livelli[z.s]], -z.a + 180 + c * 0.6, -z.b + 250, c, '#7b849b', { al: 'left', peso: 700 }); if (z.s) scrivi(g, [livelli[2]], F.box[0] + 60, F.box[1] + 160, c, '#7b849b', { al: 'left', peso: 700 }); }
      g.lineCap = 'round'; g.lineJoin = 'round';
      vie.forEach((q, r) => { g.globalAlpha = !vivo || vivo.r === r || (vivo.a !== undefined && F.arg[vivo.a].linee.includes(r)) ? 1 : 0.15; g.strokeStyle = '#fff'; g.lineWidth = w * 1.45; g.stroke(q); g.strokeStyle = K(r); g.lineWidth = w; g.stroke(q); });
      for (const a of arg) {
        const A = F.arg[a.i], [ax, ay] = A.q, col = K(a.su);
        if (!vicino(ax, ay + 200, 1000)) continue;
        g.globalAlpha = acceso(vivo, a.su, a.i) ? 1 : 0.25;
        for (const o of A.loc) {
          const s = sub[o.s], z = o.z;
          if (px * z <= (gradi > 3 ? 4 : 2.6)) { g.fillStyle = mix(col, '#ffffff', 0.45); for (let i = s.a; i < s.b; i++) { if (vivo?.f === i) g.fillStyle = col; g.fillRect(o.x + 4, o.y + (34 + (i - s.a) * 17) * z - 3, Math.min(o.w - 40, larga(foglie[i].n) * 13) * z, vivo?.f === i ? 11 : 7); if (vivo?.f === i) g.fillStyle = mix(col, '#ffffff', 0.45); } continue; }
          g.strokeStyle = col; g.lineWidth = 3 * z; g.beginPath(); g.moveTo(o.x + 8 * z, o.y + 16 * z); g.lineTo(o.x + 8 * z, o.y + (34 + (s.b - s.a - 1) * 17) * z); g.stroke();
          scrivi(g, [s.x.n], o.x, o.y, 16 * z, mix(col, SCURO, 0.3), { al: 'left', peso: 700, orlo: 0.4 });
          for (let i = s.a; i < s.b; i++) { const y = o.y + (34 + (i - s.a) * 17) * z, lui = vivo?.f === i; g.fillStyle = lui ? col : '#fff'; g.strokeStyle = col; g.lineWidth = 2 * z; g.beginPath(); g.arc(o.x + 8 * z, y, 4 * z, 0, TAU); g.fill(); g.stroke(); scrivi(g, [foglie[i].n], o.x + 18 * z, y, 13 * z, lui ? col : '#2b3040', { al: 'left', peso: lui ? 800 : 500, orlo: 0.35 }); }
        }
        const scambio = A.linee.length > 1, r = w * (scambio ? 0.95 : 0.72), c = tra(12.5 / k, 30, A.corpo);
        g.fillStyle = '#fff'; g.strokeStyle = scambio ? '#171a24' : col; g.lineWidth = w * (scambio ? 0.3 : 0.34); g.beginPath(); g.arc(ax, ay, r, 0, TAU); g.fill(); g.stroke();
        scrivi(g, A.righe, ax + (A.lato === 'left' ? r * 1.15 : A.lato === 'right' ? -r * 1.15 : 0), ay - r - c * (0.4 + 0.52 * A.righe.length), c, '#171a24', { peso: 700, orlo: 0.4, al: A.lato });
      }
      // Il nome della linea, su una targa.
      F.linee.forEach((l, r) => { const { w: tw, h } = targa(r); if (!vicino(...l.targa, 1500)) return; g.globalAlpha = acceso(vivo, r) ? 1 : 0.35; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(l.targa[0] - tw / 2 - 14, l.targa[1] - h / 2 - 14, tw + 28, h + 28, l.corpo * 0.5); g.fill(); g.fillStyle = K(r); g.beginPath(); g.roundRect(l.targa[0] - tw / 2, l.targa[1] - h / 2, tw, h, l.corpo * 0.4); g.fill(); scrivi(g, l.righe, ...l.targa, l.corpo, '#fff', { peso: 700 }); });
      g.globalAlpha = 1;
      if (n) { g.fillStyle = '#fff'; g.strokeStyle = '#171a24'; g.lineWidth = 34; g.beginPath(); g.roundRect(n.a[0] - raggio, -raggio, n.b[0] - n.a[0] + 2 * raggio, 2 * raggio, raggio); g.fill(); g.stroke(); scrivi(g, titolo, ...centro, Math.min((n.b[0] - n.a[0] + 1.7 * raggio) / largo(titolo), (1.35 * raggio) / titolo.length, 190), '#171a24', { peso: 800 }); }
    },
    sotto(x, y, k, minuto) {
      for (const r of rami) { const { w, h } = targa(r.i), t = F.linee[r.i].targa; if (Math.abs(x - t[0]) < w / 2 && Math.abs(y - t[1]) < h / 2) return { r: r.i }; }
      let m: Vivo | undefined, d = Infinity;
      if (minuto) for (const o of locale.values()) {
        const s = sub[o.s], a = arg[s.su];
        if (x < o.x - 6 || x > o.x + o.w * o.z || y < o.y + 20 * o.z || y > o.y + o.h * o.z) continue;
        const i = tra(Math.round(((y - o.y) / o.z - 34) / 17), 0, s.b - s.a - 1) + s.a;
        return { r: a.su, a: a.i, f: i };
      }
      for (const a of arg) { const A = F.arg[a.i], e = Math.max(Math.abs(A.q[0] - x) / CX, Math.abs(A.q[1] + 130 - y) / CY); if (e < d) { d = e; m = { r: a.su, a: a.i }; } }
      return d < 0.46 && !(n && Math.abs(y) < raggio && x > n.a[0] - raggio && x < n.b[0] + raggio) ? m : undefined;
    },
    zona(o, ramo) { return scatola((ramo ? arg.filter((a) => a.su === o.i) : [o]).flatMap((a): P2[] => { const { q, loc } = F.arg[a.i]; return [[q[0] - 300, q[1] - 170], [q[0] + 300, q[1] - 170], ...loc.flatMap((l): P2[] => [[l.x, l.y], [l.x + l.w * l.z, l.y + l.h * l.z]])]; }), 60); },
    posto(i) { const { o, y } = alto(i); return [o.x, y - 9 * o.z, (18 + larga(foglie[i].n) * 13) * o.z, 18 * o.z]; },
  };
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
  const p = piano(X), dove = new Map<Nodo, Vivo>();
  for (const r of p.rami) dove.set(r.x, { r: r.i });
  for (const a of p.arg) dove.set(a.x, { r: a.su, a: a.i });
  if (p.livelli > 2) p.foglie.forEach((x, f) => dove.set(x, { r: p.di[f][0], a: p.di[f][1], f }));
  let segnato: Vivo | undefined, passa: Vivo | undefined, ridipingi = () => {};
  const F = mondo(scena, 'tela', ({ f, W, H }): Disegno => {
    const G = conto(R, X, { W, H, forma }).P as Figura, [x0, y0, w, h] = G.box;
    const T: Pittore = G.forma === 'fibre' ? fibre(G, p) : G.forma === 'atlante' ? atlante(G, p) : metro(G, p, op.livelli);
    const cv = crea('canvas', '', '', f), g = cv.getContext('2d')!, dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`;
    // Sopra alla tela ci sono gli stessi nomi, trasparenti: per la tastiera, per chi ascolta la pagina, per l'anteprima e per i passaggi.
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
    const { q, w: cw } = T.centro, righe = dividi(X.n, 3), cuore = crea('h2', 'radice', righe.join('\n'), f, `left:${q[0] - cw / 2 - x0}px;top:${q[1] - cw / 2 - y0}px;width:${cw}px;height:${cw}px;font-size:${corpoCentro(righe, cw)}px`);
    cuore.dataset.n = chiave(X);
    const posti: Disegno['posti'] = new Map();
    const metti = (o: Gruppo, chi: string, ramo: boolean) => { const z = T.zona(o, ramo); nome(o.x, chi, z); posti.set(o.x, { q: [z[0] - x0, z[1] - y0, z[2], z[3]], s: ramo ? undefined : T.corpo / 13 }); };
    p.rami.forEach((r) => metti(r, `r${r.i}`, true)); p.arg.forEach((a) => metti(a, `a${a.i}`, false));
    const trova = (v?: Vivo) => (!v ? undefined : v.f !== undefined ? eco.get(`f${v.f}`) ?? nome(p.foglie[v.f], `f${v.f}`, T.posto(v.f)) : eco.get(v.a !== undefined ? `a${v.a}` : `r${v.r}`));
    let ora = [1, 0, 0];
    const dipingi = (k: number, x: number, y: number) => {
      ora = [k, x, y];
      // La carta si muove e la tela no: il suo spostamento è il contrario.
      cv.style.transform = `scale(${1 / k}) translate(${-x}px,${-y}px)`;
      const X = x - x0 * k, Y = y - y0 * k;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(dpr * k, 0, 0, dpr * k, dpr * X, dpr * Y);
      T.dipingi({ g, k, vivo: passa ?? segnato, vede: ([a, b, c, d]) => a * k + X < W && (a + c) * k + X > 0 && b * k + Y < H && (b + d) * k + Y > 0, vicino: (a, b, m) => { const u = a * k + X, v = b * k + Y, z = m * k; return u > -z && u < W + z && v > -z && v < H + z; } });
    };
    ridipingi = () => { if (cv.isConnected) dipingi(ora[0], ora[1], ora[2]); };
    return {
      w, h, posti, massimo: 1.45, dipingi,
      sotto: (cx, cy, k, minuto) => trova(T.sotto(cx + x0, cy + y0, k, minuto)),
      accendi(e) { const v = e?.dataset.chi, i = Number(v?.slice(1)), x = !v ? undefined : v[0] === 'r' ? p.rami[i].x : v[0] === 'a' ? p.arg[i].x : p.foglie[i]; const nuovo = x && dove.get(x); if (nuovo !== passa) { passa = nuovo; ridipingi(); } },
    };
  }, (n) => op.quando(n ?? X));
  // La tela non aspetta il carattere come fa la pagina: quando arriva si ridipinge.
  Promise.all([500, 600, 700, 800].map((n) => document.fonts.load(`${n} 16px 'Gabarito Variable'`, 'aő'))).then(() => ridipingi(), () => {});
  return {
    ...F,
    vai(n, subito, segna) { passa = undefined; const v = segna && dove.get(segna); segnato = v || undefined; F.vai(n, subito); ridipingi(); },
  };
}
