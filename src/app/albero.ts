// «Cosa contiene»: l'albero tutto aperto. Al centro la materia, intorno i rami, poi gli argomenti con dentro tutti i loro nomi.
import { crea, misura, mondo, riempi, tra, type Disegno, type Vista } from './mondo';
import type { Nodo } from './nodi';

/** Un nome lungo su più righe, il più possibile pari. */
function dividi(s: string, righe: number): string[] {
  const p = s.split(' ');
  if (righe < 2 || s.length < 13 || p.length < 2) return [s];
  const tagli = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(' '), p.slice(i + 1).join(' ')]).filter(([a]) => !/(^| )(e|and|of|della|di)$/.test(a));
  if (!tagli.length) return [s];
  const [a, b] = tagli.sort((a, b) => Math.max(...a.map((r) => misura(r, 1, 700))) - Math.max(...b.map((r) => misura(r, 1, 700))))[0];
  return righe > 2 && b.length > 16 ? [a, ...dividi(b, righe - 1)] : [a, b];
}

export function albero(scena: HTMLElement, R: Nodo, op: { inizio: boolean; quando(n: Nodo): void }): Vista {
  const pieno = R.f.some((b) => b.f.some((t) => t.f.length));
  return mondo(scena, 'albero', ({ f, W, H, tel }): Disegno => {
    const uno = W < 1180, posti: Disegno['posti'] = new Map(), F = R.f;
    // Due lati che pesano uguale; sugli schermi stretti uno solo.
    const riga = tel ? (op.inizio ? 62 : pieno ? 84 : 25) : op.inizio ? 17.2 : pieno ? 26 : 22, stacco = tel ? 14 : op.inizio ? 15 : 13, basso = tel ? 50 : op.inizio ? 46 : pieno ? 45 : 36;
    const serve = (b: Nodo) => Math.max(basso, b.f.length * riga) + stacco;
    let taglio = F.length;
    if (!uno && F.length > 1) {
      const tot = F.reduce((s, b) => s + serve(b), 0);
      let somma = 0, scarto = Infinity;
      F.slice(0, -1).forEach((b, i) => { somma += serve(b); if (Math.abs(tot - 2 * somma) < scarto) { scarto = Math.abs(tot - 2 * somma); taglio = i + 1; } });
      if (op.inizio) taglio = F.length / 2;
    }
    const lati = [F.slice(0, taglio), F.slice(taglio)], alti = lati.map((l) => l.reduce((s, b) => s + serve(b), 0));
    // Se in altezza non ci sta, la carta si allarga in proporzione: resta della forma dello schermo.
    const m = uno ? 1 : Math.max(1, Math.max(...alti) / (H - 8)), w = W * m, h = uno ? Math.max(H, alti[0] + 12) : H * m;
    const cx = uno ? -30 : w / 2, cy = h / 2, r = uno ? 0 : op.inizio ? tra(w * 0.046, 56, 96) : pieno ? 64 : 74;
    const f1 = tel ? 14 : op.inizio ? tra(w / 84, 15, 21) : pieno ? 16 : 17, f2 = tel ? 14.5 : op.inizio ? 13.4 : pieno ? 14.5 : 15.5;
    let grossi = '', sottili = '';
    const maxq = Math.max(...F.map((b) => b.q));
    lati.forEach((l, i) => {
      if (!l.length) return;
      const v = i ? -1 : 1, avanzo = Math.max(0, h - 8 - alti[i]), nodi = l.reduce((s, b) => s + Math.max(1, b.f.length), 0);
      const piu = uno ? 0 : Math.min(op.inizio ? 5 : 16, (avanzo * 0.75) / nodi), aria = stacco + (uno ? 0 : Math.min(60, (avanzo - piu * nodi) / l.length));
      const testi = l.map((b) => dividi(b.n, tel ? 3 : pieno ? 2 : 1)), lb = l.map((b, j) => Math.max(...testi[j].map((s) => misura(s, f1, 700))) + f1 * (b.ic ? 3.2 : 1.8));
      const x1 = uno ? 8 : r + (pieno ? tra(w * 0.024, 26, 50) : tra(w * 0.045, 30, 80)), x2 = x1 + Math.max(...lb) + (tel ? 16 : tra(w * (pieno ? 0.02 : 0.03), 22, 56));
      let y = uno ? 6 : (h - (alti[i] - stacco * l.length + piu * nodi + aria * l.length)) / 2 + aria / 2;
      l.forEach((b, j) => {
        const passo = riga + piu, altoB = Math.max(basso, b.f.length * passo), yb = y + altoB / 2, X = (d: number, largo = 0) => (v > 0 ? cx * (uno ? 0 : 1) + d : cx - d - largo);
        const pillola = crea('a', `n d1${v < 0 ? ' sx' : ''}${testi[j].length > 1 ? ' due' : ''}${b.grigio ? ' grigio' : ''}`, '', f, `--k:${b.k};left:${X(x1, lb[j])}px;top:${yb}px;width:${lb[j]}px;font-size:${f1}px`);
        if (b.href) pillola.href = b.href;
        pillola.dataset.n = `1-${b.id}`;
        if (b.ic) pillola.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 256 256" aria-hidden="true">${b.ic}</svg>`);
        crea('span', '', testi[j].join('\n'), pillola);
        // Il ramo grosso, che si assottiglia.
        const s1 = 2.2 + 6.5 * Math.sqrt(b.q / maxq), t1 = s1 * 0.42, a = uno ? cx : cx + v * (r - 6), z = X(x1 + 6), c = (z - a) * 0.55;
        grossi += `<path fill="${b.k}" d="M${a} ${cy - s1}C${a + c} ${cy - s1} ${z - c} ${yb - t1} ${z} ${yb - t1}H${X(x1 + lb[j] - 6)}V${yb + t1}H${z}C${z - c} ${yb + t1} ${a + c} ${cy + s1} ${a} ${cy + s1}Z"/>`;
        let y0 = yb - (b.f.length * passo) / 2;
        const parte = X(x1 + lb[j] - 4), arriva = X(x2), bordo = w / (uno ? 1 : 2) - 12;
        let d = '', cima = y0;
        for (const t of b.f) {
          const yt = tel && pieno ? y0 + 11 : y0 + passo / 2, pieni = misura(t.n, 1, 600) + (t.ic ? 1.55 : 0), ft = uno ? Math.min(f2, (w - x2 - 13) / pieni) : f2, lt = pieni * ft + 9, g = (arriva - parte) * 0.55;
          d += `M${parte} ${yb}C${parte + g} ${yb} ${arriva - g} ${yt} ${arriva} ${yt}`;
          const carta = crea('div', 'carta', '', f, `--k:${t.k}`);
          carta.dataset.n = `2-${t.id}`;
          const titolo = crea(t.href ? 'a' : 'span', `n d2 titolo${v < 0 ? ' sx' : ''}${t.grigio ? ' grigio' : ''}`, '', carta, `left:${X(x2, lt)}px;top:${yt}px;width:${lt}px;font-size:${ft}px`);
          if (t.href) (titolo as HTMLAnchorElement).href = t.href;
          if (t.ic) titolo.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 256 256" aria-hidden="true">${t.ic}</svg>`);
          crea('span', '', t.n, titolo);
          if (t.f.length) {
            const da = tel ? x2 + 5 : x2 + lt + 9, spazio = bordo - da, aria = tel ? 19 : passo * 0.26, alto = passo - aria - (tel ? 6 : 1), cima = y0 + aria;
            const c = riempi(t, [X(da, spazio), cima, spazio, alto], carta);
            if (c) {
              if (v < 0) c.e.style.left = `${cx - da - c.w}px`;
              if (!tel) d += `M${arriva} ${yt}H${X(da)}`;
              const lx = v > 0 ? X(da) : cx - da - c.w;
              const alta = ft * 1.25;
              posti.set(t, { s: c.s, q: [lx, y0, c.w, passo], tit: { e: titolo, x: X(x2, lt), y: yt - alta / 2, w: lt, h: alta, nx: lx, ny: cima + 0.5, nw: c.w, aria } });
            }
          } else posti.set(t, { q: [X(x2, lt), y0, lt, passo] });
          y0 += passo;
        }
        sottili += `<path stroke="${b.k}" d="${d}"/>`;
        cima = Math.min(cima, yb - basso / 2);
        const largo = bordo - x1;
        posti.set(b, { q: [X(x1, largo), cima, largo, altoB] });
        y += altoB + aria;
      });
    });
    f.insertAdjacentHTML('afterbegin', `<svg class="fili" width="${w}" height="${h}" aria-hidden="true"><g class="sottili">${sottili}</g>${grossi}</svg>`);
    if (!uno) {
      const righe = dividi(R.n, 3), corpo = Math.min(op.inizio ? 26 : 22, (r * 1.72) / Math.max(...righe.map((s) => misura(s, 1, 700))));
      crea('h2', 'radice', righe.join('\n'), f, `--k:${R.k};left:${cx}px;top:${cy}px;width:${r * 2}px;height:${r * 2}px;font-size:${corpo}px`);
    }
    return { w, h, posti };
  }, (n) => op.quando(n ?? R));
}
