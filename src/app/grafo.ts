// Disegna il grafo, piatto o in 3D. Passando da una cosa all'altra i nomi che restano scivolano al posto nuovo: si capisce sempre da dove si viene.
import type { Punto, Scena } from './grafo-dati';
import { posti, type Posti } from './grafo-posti';
import { misura } from './misure';
import { crea, piccolo, tra } from './mondo';
import { dividi } from './posa';

export interface VistaGrafo {
  vai(quale: (tel: boolean) => Scena, tre: boolean, subito?: boolean): void;
  ingrandisci(k: number): void; scorri(dx: number, dy: number): void; ferma(): void;
  /** Il nome che è un elemento della pagina in questo momento. */
  punto(e: HTMLElement): Punto | undefined;
  prova(): { nomi: number; scritti: number; toccati: number; S: number; centro: [number, number] };
}
const DURA = 850, quieto = matchMedia('(prefers-reduced-motion: reduce)');
const dolce = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const canali = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mischia = (h: string, con: string, q: number) => { const a = canali(h), b = canali(con); return `rgb(${a.map((v, i) => Math.round(v * q + b[i] * (1 - q))).join()})`; };
const tinte = new Map<string, { scuro: string; velo: string }>();
const tinta = (h: string) => tinte.get(h) ?? tinte.set(h, { scuro: mischia(h, '#0d0f16', 0.8), velo: mischia(h, '#ffffff', 0.14) }).get(h)!;
const GRIGIO = '#9aa1b4', mezze = new Map<string, string>();
/** Un filo tra due aree ha il colore di mezzo. */
const meta = (a: string, b: string) => mezze.get(a + b) ?? mezze.set(a + b, mischia(a, b, 0.5)).get(a + b)!;
interface Visto { x: number; y: number; q: number; a: number }

export function disegnaGrafo(scena: HTMLElement): VistaGrafo {
  scena.querySelectorAll('.mondo:not(.va)').forEach((e) => e.remove());
  const f = crea('div', 'mondo grafo', '', scena), tela = crea('canvas', '', '', f), penna = tela.getContext('2d')!;
  crea('i', 'radice', '', f); // Il centro, per i passaggi da un disegno all'altro.
  let W = 1, H = 1, dpr = 1, tel = false, quale: ((tel: boolean) => Scena) | undefined, G: Scena = { chiave: '', forma: 'rete', punti: [], fili: [] }, P: Posti | undefined, tre = false;
  let mezzo: { w: number; h: number; righe?: string[] }[] = [], vicini: Set<number>[] = [];
  // Lo sguardo: quanto si ingrandisce, dove si guarda, e nel 3D da che parte.
  let S = 1, S0 = 1, cx = 0, cy = 0, giro = 0.4, alza = 0.12;
  let volo: { t0: number; da: [number, number, number]; a: [number, number, number] } | undefined;
  // I nomi di prima, dov'erano sullo schermo.
  let prima = new Map<string, Visto>(), vanno: { p: Punto; v: Visto }[] = [], nato = 0, nascita: Visto | undefined;
  let visti: Visto[] = [], coperti = new Uint8Array(0);
  let passa: number | undefined, sulFilo: number | undefined, segno: HTMLAnchorElement | undefined, spento = 0;

  function misuraNomi() {
    mezzo = G.punti.map((p) => {
      if (p.tipo === 'centro') { const righe = dividi(p.n, 3), r = Math.max(tel ? 34 : 50, Math.max(...righe.map((x) => misura(x, p.corpo, 700))) * 0.62, righe.length * p.corpo * 0.95); return { w: r, h: r, righe }; }
      const L = misura(p.n, p.corpo, p.tipo === 'nome' ? 600 : 700) + (p.nota ? misura(p.nota, p.corpo * 0.82, 500) + p.corpo * 0.38 : 0);
      return p.tipo === 'pillola' ? { w: L / 2 + p.corpo * 0.55, h: p.corpo * 0.86 } : { w: L / 2 + 1, h: p.corpo * 0.64 };
    });
    vicini = G.punti.map(() => new Set<number>());
    for (const { a, b } of G.fili) { vicini[a].add(b); vicini[b].add(a); }
    P = posti(G, mezzo, W - (tel ? 8 : 40), H - (tel ? 10 : 24));
    S0 = tre ? 0.94 : Math.min((W - (tel ? 8 : 40)) / P.W, (H - (tel ? 10 : 24)) / P.H);
  }
  /** Lo sguardo che fa vedere tutto; per un'area, le sue materie. */
  function intero(): [number, number, number] {
    if (!G.acceso || tre) return [S0, 0, 0];
    const I = [...G.acceso], a = (e: number, s: number) => I.map((i) => P!.p2[i * 2 + e] + s * (e ? mezzo[i].h : mezzo[i].w));
    const x0 = Math.min(...a(0, -1)), x1 = Math.max(...a(0, 1)), y0 = Math.min(...a(1, -1)), y1 = Math.max(...a(1, 1));
    return [Math.min(S0 * 1.7, (W * 0.86) / (x1 - x0), (H * 0.84) / (y1 - y0)), (x0 + x1) / 2, (y0 + y1) / 2];
  }
  /** Un nome non esce dal bordo finché il suo punto si vede. */
  const dentro = (x: number, m: number) => (x < 0 || x > W || m * 2 > W - 8 ? x : tra(x, m + 4, W - m - 4));
  const scrivono = (s: number) => (s < 1 ? s : Math.sqrt(s));
  function proietta(i: number): Visto {
    if (!tre) return { x: W / 2 + (P!.p2[i * 2] - cx) * S, y: H / 2 + (P!.p2[i * 2 + 1] - cy) * S, q: scrivono(S), a: 1 };
    const x = P!.p3[i * 3], y = P!.p3[i * 3 + 1], z = P!.p3[i * 3 + 2], ca = Math.cos(giro), sa = Math.sin(giro), cb = Math.cos(alza), sb = Math.sin(alza);
    const qx = x * ca + z * sa, qz = z * ca - x * sa, qy = y * cb - qz * sb, qw = y * sb + qz * cb, v = 1 + (qw * S) / (P!.raggio * 3.6);
    // Chi sta dietro è più piccolo e più chiaro: è così che si vede la profondità.
    return v < 0.15 ? { x: -9e4, y: 0, q: 0.1, a: 0 } : { x: dentro(W / 2 + ((qx - cx) * S) / v, mezzo[i].w * tra(scrivono(S) / v, 0.5, 2.4)), y: H / 2 + ((qy - cy) * S) / v, q: tra((scrivono(S) / v) * (G.punti[i].tipo === 'centro' ? 1 : 0.86), 0.5, 2.4), a: tra(1.55 - 0.62 * v, 0.3, 1) };
  }

  // ——— Ogni quadro ———
  let quadro = 0, vivo = true, scorso = 0, ultimo = 0, fuori = true, attesa = 0;
  const sveglia = () => { quadro ||= requestAnimationFrame(gira); };
  function gira(ora: number) {
    quadro = 0;
    if (!vivo || !P) return;
    const dt = Math.min(50, ora - (scorso || ora)); scorso = ora;
    let ancora = false;
    if (volo) { const t = tra((ora - volo.t0) / DURA, 0, 1), e = dolce(t); [S, cx, cy] = volo.da.map((v, i) => v + (volo!.a[i] - v) * e); if (t < 1) ancora = true; else volo = undefined; }
    const e = quieto.matches ? 1 : dolce(tra((ora - nato) / DURA, 0, 1)); if (e < 1) ancora = true;
    const vuole = passa !== undefined || sulFilo !== undefined || G.acceso ? 1 : 0;
    if (Math.abs(spento - vuole) > 0.01) { spento += (vuole - spento) * (quieto.matches ? 1 : 1 - Math.exp(-dt / 80)); ancora = true; } else spento = vuole;
    const solo = tre && !quieto.matches && !dita.size && passa === undefined && sulFilo === undefined && !document.hidden;
    if (solo && ora - ultimo > 2400) { giro += dt * 0.00007; ancora = true; }
    dipingi(e);
    if (segno) metti();
    if (ancora) sveglia(); else { scorso = 0; if (solo && !fuori) { clearTimeout(attesa); attesa = window.setTimeout(sveglia, 2500); } }
  }
  const acceso = (i: number) => (passa !== undefined ? i === passa || vicini[passa].has(i) || (!!G.punti[passa].su && G.punti[passa].su! > 0 && vicini[G.punti[passa].su!].has(i) && i < 2) : sulFilo !== undefined ? i === G.fili[sulFilo].a || i === G.fili[sulFilo].b : !G.acceso || G.acceso.has(i) || [...vicini[i]].some((j) => G.acceso!.has(j)));
  /** Un'idea accesa porta con sé anche chi la contiene: si vede tutta la strada fino al centro. */
  const filoAcceso = (k: number) => { const { a, b } = G.fili[k]; return passa !== undefined ? a === passa || b === passa || G.punti[passa].su === b || G.punti[passa].su === a && a > 0 && b === 1 : sulFilo !== undefined ? k === sulFilo : !G.acceso || G.acceso.has(a) || G.acceso.has(b); };
  function curva(a: Visto, b: Visto) {
    // Un filo appena curvo si segue meglio quando ne incrocia altri.
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, k = G.forma === 'rete' && !tre ? 0.1 : 0; return [mx - (b.y - a.y) * k, my + (b.x - a.x) * k];
  }
  function dipingi(e: number) {
    const da = (p: Punto) => prima.get(p.k) ?? nascita;
    visti = G.punti.map((p, i) => { const v = proietta(i), o = da(p); if (e >= 1 || !o) return { ...v, a: v.a * (prima.has(p.k) ? 1 : e) }; return { x: o.x + (v.x - o.x) * e, y: o.y + (v.y - o.y) * e, q: o.q + (v.q - o.q) * e, a: prima.has(p.k) ? o.a + (v.a - o.a) * e : v.a * e }; });
    penna.setTransform(dpr, 0, 0, dpr, 0, 0); penna.clearRect(0, 0, W, H); penna.lineCap = 'round'; penna.lineJoin = 'round'; penna.textBaseline = 'middle';
    const fitti = G.forma === 'ponti' ? 0.1 : G.forma === 'coppia' ? 0.38 : 0.44;
    const filo = (k: number, acc: boolean) => {
      const { a, b, l, colore: c } = G.fili[k], A = visti[a], B = visti[b]; if (A.a <= 0 || B.a <= 0) return;
      const [x, y] = curva(A, B);
      penna.globalAlpha = (acc && spento ? fitti + (0.85 - fitti) * spento * (G.acceso && passa === undefined && sulFilo === undefined ? 0.4 : 1) : fitti * (1 - spento * 0.85)) * e * Math.min(A.a, B.a);
      penna.lineWidth = Math.max(0.6, l * Math.min(A.q, B.q, 1.6)); penna.strokeStyle = c || meta(G.punti[a].colore, G.punti[b].colore);
      penna.beginPath(); penna.moveTo(A.x, A.y); penna.quadraticCurveTo(x, y, B.x, B.y); penna.stroke();
    };
    G.fili.forEach((_, k) => { if (!filoAcceso(k)) filo(k, false); }); G.fili.forEach((_, k) => { if (filoAcceso(k)) filo(k, true); });
    if (e < 1) for (const { p, v } of vanno) scrivi(p, undefined, { ...v, a: v.a * Math.max(0, 1 - e * 2.2) });
    // Nel 3D i nomi si coprono: si scrive prima chi sta davanti, degli altri resta un punto.
    coperti = new Uint8Array(G.punti.length);
    let ordine = G.punti.map((_, i) => i);
    if (tre) {
      const scritti: number[][] = [], conta = (i: number) => (i === passa ? 1e12 : 0) + (acceso(i) && spento ? 1e10 : 0) + (G.punti[i].tipo === 'nome' ? 0 : 1e6) + visti[i].q * 1e4 + Math.min(G.punti[i].peso, 9e3);
      ordine.sort((a, b) => conta(b) - conta(a));
      for (const i of ordine) { const v = visti[i], { w, h } = mezzo[i], r = [v.x - w * v.q, v.y - h * v.q, v.x + w * v.q, v.y + h * v.q]; if (scritti.some((q) => r[0] < q[2] && q[0] < r[2] && r[1] < q[3] && q[1] < r[3])) coperti[i] = 1; else scritti.push(r); }
      ordine = ordine.reverse();
    }
    for (const i of ordine) { const v = visti[i], acc = acceso(i); scrivi(G.punti[i], i, { ...v, a: v.a * (acc ? 1 : 1 - spento * 0.84) }); }
    penna.globalAlpha = 1;
  }
  function scrivi(p: Punto, i: number | undefined, { x, y, q, a }: Visto) {
    if (a < 0.02 || x < -300 || x > W + 300 || y < -60 || y > H + 60) return;
    const { scuro, velo } = tinta(p.colore), c = p.corpo * q;
    penna.globalAlpha = a;
    if (i !== undefined && coperti[i]) { penna.fillStyle = p.colore; penna.globalAlpha = a * 0.8; penna.beginPath(); penna.arc(x, y, Math.max(1.8, c * 0.2), 0, 7); penna.fill(); return; }
    if (p.tipo === 'centro') {
      const m = i === undefined ? undefined : mezzo[i], righe = m?.righe ?? dividi(p.n, 3), r = (m?.w ?? 40) * q;
      penna.fillStyle = p.colore; penna.beginPath(); penna.arc(x, y, r, 0, 7); penna.fill();
      penna.fillStyle = '#fff'; penna.textAlign = 'center'; penna.font = `700 ${c}px 'Gabarito Variable', system-ui, sans-serif`;
      righe.forEach((t, j) => penna.fillText(t, x, y + (j - (righe.length - 1) / 2) * c * 1.06)); penna.textAlign = 'left';
      return;
    }
    const peso = p.tipo === 'nome' ? 600 : 700, L = misura(p.n, c, peso), n = p.nota ? misura(p.nota, c * 0.82, 500) + c * 0.38 : 0, x0 = x - (L + n) / 2;
    if (p.tipo === 'pillola') { penna.fillStyle = '#fff'; penna.beginPath(); penna.roundRect(x0 - c * 0.55 - 1.5, y - c * 0.86 - 1.5, L + n + c * 1.1 + 3, c * 1.72 + 3, c); penna.fill(); penna.fillStyle = velo; penna.beginPath(); penna.roundRect(x0 - c * 0.55, y - c * 0.86, L + n + c * 1.1, c * 1.72, c * 0.86); penna.fill(); }
    penna.font = `${peso} ${c}px 'Gabarito Variable', system-ui, sans-serif`; penna.fillStyle = scuro;
    if (p.tipo === 'nome') { penna.strokeStyle = '#fff'; penna.lineWidth = c * 0.36; penna.strokeText(p.n, x0, y); }
    penna.fillText(p.n, x0, y);
    if (p.nota) { if (p.tipo === 'nome') { penna.font = `500 ${c * 0.82}px 'Gabarito Variable', system-ui, sans-serif`; penna.strokeText(p.nota, x0 + L + c * 0.38, y); } penna.font = `500 ${c * 0.82}px 'Gabarito Variable', system-ui, sans-serif`; penna.globalAlpha = a * 0.72; penna.fillText(p.nota, x0 + L + c * 0.38, y); }
  }

  // ——— Scegliere un nome o un filo ———
  function sotto(px: number, py: number, giro: number): { i?: number; k?: number } {
    let i: number | undefined, d = giro;
    visti.forEach((v, j) => { if (v.a <= 0) return; const q = coperti[j] ? 0.15 : v.q, a = Math.max(0, Math.abs(px - v.x) - mezzo[j].w * q), b = Math.max(0, Math.abs(py - v.y) - mezzo[j].h * q), t = Math.hypot(a, b) + (coperti[j] ? 5 : 0); if (t < d) { d = t; i = j; } });
    if (d <= 3) return { i };
    let k: number | undefined, m = 7;
    G.fili.forEach((x, j) => {
      if (!x.dice) return;
      const A = visti[x.a], B = visti[x.b], [cX, cY] = curva(A, B);
      for (let t = 0.04; t < 1; t += 0.04) { const u = 1 - t, v = Math.hypot(u * u * A.x + 2 * u * t * cX + t * t * B.x - px, u * u * A.y + 2 * u * t * cY + t * t * B.y - py) - x.l / 2; if (v < m) { m = v; k = j; } }
    });
    return k === undefined ? { i } : { k };
  }
  function metti() {
    const L = segno!.offsetWidth, A = segno!.offsetHeight; let x: number, y: number;
    if (passa !== undefined) ({ x, y } = visti[passa]); else { const { a, b } = G.fili[sulFilo!], p = visti[a], q = visti[b], [u, v] = curva(p, q); x = (p.x + 2 * u + q.x) / 4; y = (p.y + 2 * v + q.y) / 4;
      // La frase non copre i due nomi di cui parla: se il filo è corto sta sotto, o sopra se sotto non c'è posto.
      if (Math.abs(p.x - q.x) < L + mezzo[a].w + mezzo[b].w + 16 && Math.abs(p.y - q.y) < A + mezzo[a].h + mezzo[b].h + 16) { const sotto = Math.max(p.y + mezzo[a].h, q.y + mezzo[b].h) + A / 2 + 10; y = sotto + A / 2 < H - 4 ? sotto : Math.min(p.y - mezzo[a].h, q.y - mezzo[b].h) - A / 2 - 10; } }
    segno!.style.translate = `${Math.round(tra(x - L / 2, 4, Math.max(4, W - L - 4)))}px ${Math.round(tra(y - A / 2, 4, H - A - 4))}px`;
  }
  function segnala({ i, k }: { i?: number; k?: number } = {}) {
    if (i === passa && k === sulFilo) return;
    segno?.remove(); segno = undefined; passa = i; sulFilo = k;
    const p = i === undefined ? undefined : G.punti[i], filo = k === undefined ? undefined : G.fili[k];
    if (p || filo) {
      segno = crea('a', filo ? 'punto dice' : `punto ${p!.tipo}`, filo?.dice ?? p!.n, f, `--k:${p?.colore ?? (filo!.colore || GRIGIO)};font-size:${p ? Math.max(tel ? 13 : 15, p.corpo * visti[i!].q * 1.06) : tel ? 14 : 16}px`);
      const h = p ? p.href : filo!.href; if (h) segno.href = h;
      if (p?.tipo === 'centro') segno.style.visibility = 'hidden';
      segno.draggable = false; metti();
    }
    scena.classList.toggle('su-un-nome', !!segno?.getAttribute('href'));
    sveglia(); scena.dispatchEvent(new CustomEvent('sopra', { detail: segno }));
  }

  // ——— Mouse e dita ———
  const dita = new Map<number, [number, number]>();
  let mosso = 0, guarda = 0;
  const qui = (e: MouseEvent): [number, number] => { const b = scena.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const sposta = (dx: number, dy: number) => { const lx = (P?.W ?? W) * 0.6, ly = (P?.H ?? H) * 0.6; cx = tra(cx - dx / S, -lx, lx); cy = tra(cy - dy / S, -ly, ly); };
  function zoom(k: number, px = W / 2, py = H / 2) { volo = undefined; const s = tra(S * k, S0 * 0.7, Math.max(6, S0 * 6)), q = 1 / S - 1 / s; cx += (px - W / 2) * q; cy += (py - H / 2) * q; S = s; ultimo = performance.now(); sveglia(); }
  const giu = (e: PointerEvent) => { if (e.button > 0 && e.button !== 2) return; volo = undefined; ultimo = performance.now(); dita.set(e.pointerId, qui(e)); mosso = dita.size > 1 ? 99 : 0; try { scena.setPointerCapture(e.pointerId); } catch { /* il dito è già andato via */ } };
  const muovi = (e: PointerEvent) => {
    const p = qui(e), da = dita.get(e.pointerId);
    fuori = false; ultimo = performance.now();
    if (!da) { if (e.pointerType === 'mouse') { cancelAnimationFrame(guarda); guarda = requestAnimationFrame(() => { if (performance.now() - nato > DURA * 0.8) segnala(sotto(...p, 34)); }); } return; }
    const dx = p[0] - da[0], dy = p[1] - da[1]; mosso += Math.hypot(dx, dy);
    if (mosso < 5) return;
    segnala();
    if (dita.size === 1) { if (tre && !(e.shiftKey || e.buttons === 2)) { giro += dx * 0.005; alza = tra(alza - dy * 0.005, -1.45, 1.45); } else sposta(dx, dy); }
    else if (dita.size === 2) { const o = [...dita].find(([k]) => k !== e.pointerId)![1], a = Math.hypot(da[0] - o[0], da[1] - o[1]), b = Math.hypot(p[0] - o[0], p[1] - o[1]); sposta(dx / 2, dy / 2); if (a > 1) zoom(b / a, (p[0] + o[0]) / 2, (p[1] + o[1]) / 2); }
    dita.set(e.pointerId, p); sveglia();
  };
  const su = (e: PointerEvent) => {
    if (!dita.delete(e.pointerId) || e.type === 'pointercancel' || mosso >= 5 || e.button) return;
    const dito = e.pointerType !== 'mouse', c = sotto(...qui(e), dito ? 26 : 34), gia = dito && c.k !== undefined && c.k === sulFilo;
    segnala(c);
    // Con il dito un filo prima dice che cosa lega; toccandolo ancora si apre.
    if (!segno || (dito && c.k !== undefined && !gia)) return;
    segno.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, metaKey: e.metaKey, ctrlKey: e.ctrlKey, shiftKey: e.shiftKey }));
  };
  const rotella = (e: WheelEvent) => { e.preventDefault(); segnala(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.011 : e.deltaMode ? 0.06 : 0.0022)), ...qui(e)); };
  const via = () => { fuori = true; cancelAnimationFrame(guarda); if (!dita.size) segnala(); };
  const niente = (e: Event) => e.preventDefault();
  /** Il clic del browser arriva dopo il nostro: si apre una volta sola. */
  const doppio = (e: MouseEvent) => { if (e.isTrusted) { e.preventDefault(); e.stopPropagation(); } };
  const eventi = [['pointerdown', giu], ['pointermove', muovi], ['pointerup', su], ['pointercancel', su], ['pointerleave', via], ['wheel', rotella], ['contextmenu', niente], ['click', doppio]] as [string, EventListener][];
  for (const [n, g] of eventi) scena.addEventListener(n, g, { passive: false });

  function misuraScena() {
    const w = scena.clientWidth, h = scena.clientHeight;
    if (!w || !h || (w === W && h === H)) return false;
    W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1); tel = piccolo(W, H); tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    return true;
  }
  const occhi = new ResizeObserver(() => { if (!misuraScena() || !quale) return; G = quale(tel); misuraNomi(); if (volo) volo.a = intero(); else [S, cx, cy] = intero(); cancelAnimationFrame(quadro); gira(performance.now()); });
  misuraScena(); occhi.observe(scena);

  return {
    vai(q, a3, subito) {
      segnala(); misuraScena();
      const vecchi = G.punti, erano = visti, primo = !P, eraTre = tre, eraG = G.chiave;
      prima = new Map(); if (!primo && !subito) vecchi.forEach((p, i) => { if (erano[i]) prima.set(p.k, erano[i]); });
      quale = q; tre = a3; G = q(tel); misuraNomi();
      const ora = new Set(G.punti.map((p) => p.k));
      vanno = vecchi.flatMap((p, i) => (erano[i] && !ora.has(p.k) ? [{ p, v: erano[i] }] : []));
      nascita = G.forma === 'stella' ? prima.get(G.punti[0].k) ?? { x: W / 2, y: H / 2, q: 0.6, a: 0 } : undefined;
      nato = subito || primo ? -1e9 : performance.now(); ultimo = performance.now() - (primo ? 1400 : 0);
      const a = intero();
      // Tra tutto e un'area il disegno è lo stesso: si vola. Altrimenti si muovono i nomi.
      if (!subito && !primo && eraTre === tre && G.forma === 'rete' && /^(tutto|area) /.test(eraG) && !quieto.matches) { nato = -1e9; volo = { t0: performance.now(), da: [S, cx, cy], a }; } else { volo = undefined; [S, cx, cy] = a; }
      spento = G.acceso ? 1 : 0; cancelAnimationFrame(quadro); gira(performance.now());
    },
    ingrandisci: (k) => zoom(k),
    scorri(dx, dy) { if (Math.abs(dx) + Math.abs(dy) > 9) volo = { t0: performance.now(), da: [S, cx, cy], a: intero() }; else sposta(-dx * W, -dy * H); sveglia(); },
    ferma() { vivo = false; cancelAnimationFrame(quadro); cancelAnimationFrame(guarda); clearTimeout(attesa); occhi.disconnect(); for (const [n, g] of eventi) scena.removeEventListener(n, g); scena.classList.remove('su-un-nome'); },
    punto: (e) => (e === segno && passa !== undefined ? G.punti[passa] : undefined),
    prova() {
      let toccati = 0;
      if (!tre) visti.forEach((a, i) => { for (let j = i + 1; j < visti.length; j++) { const b = visti[j]; if (Math.abs(a.x - b.x) < (mezzo[i].w + mezzo[j].w) * a.q - 1 && Math.abs(a.y - b.y) < (mezzo[i].h + mezzo[j].h) * a.q - 1) toccati++; } });
      return { nomi: G.punti.length, scritti: G.punti.length - coperti.reduce((s, v) => s + v, 0), toccati, S, centro: [cx, cy] };
    },
  };
}
