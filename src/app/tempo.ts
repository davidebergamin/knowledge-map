// «Nel tempo»: una linea sola che si scorre dall'alto in basso. Un colore per ramo, un blocco per argomento largo quanto è durato, e sotto una striscia colorata per ogni ramo minore.
import type { DatoDisciplina } from '../lib/dati';
import { TESTI } from '../lib/lingua';
import { crea, misura, mondo, tra, type Disegno, type Vista } from './mondo';
import { GRIGIO, LINGUA, colore, type Nodo } from './nodi';

const t = TESTI[LINGUA];
const OGGI = new Date().getFullYear();
const TACCHE = [-3.5e6, -1e6, -1e5, -2e4, -1e4, -5000, -3000, -2000, -1000, -500, 1, 500, 1000, 1300, 1500, 1600, 1700, 1800, 1850, 1900, 1950, OGGI];
export const periodo = ([a, b]: [number, number]) => (a === b ? t.anno(a) : b >= OGGI ? t.dalOggi(t.anno(a)) : t.dalAl(t.anno(a), t.anno(b)));
const pulito = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function tempo(scena: HTMLElement, D: DatoDisciplina, rami: Nodo[], op: { scelto(): number | undefined; quando(n?: Nodo): void }): Vista {
  let blocchi = new Map<number, HTMLElement>(), cercato: Nodo | undefined;
  const segna = (i?: number) => {
    blocchi.forEach((b, j) => b.classList.toggle('lui', j === i));
    scena.querySelectorAll('.segnato').forEach((e) => e.classList.remove('segnato'));
    if (cercato && i !== undefined) blocchi.get(i)?.querySelector(`[data-v="${CSS.escape(cercato.id)}"]`)?.classList.add('segnato');
  };
  const F = mondo(scena, 'tempo', ({ f, W, tel }): Disegno => {
    const stretto = W < 900, LX = stretto ? 16 : 176, DX = stretto ? 16 : 30, corpo = 14, riga = 20;
    blocchi = new Map();
    const Q = rami.flatMap((r) => r.f).filter((x) => x.a!.t), inizi = Q.map((x) => x.a!.t![0]), primo = Math.min(...inizi), ultimo = Math.min(OGGI, Math.max(...Q.map((x) => x.a!.t![1])));
    // Ai periodi in cui è successo di più tocca più spazio.
    let K = TACCHE.slice(Math.max(0, TACCHE.findLastIndex((k) => k <= primo)), TACCHE.findIndex((k) => k >= ultimo) + 1);
    const conta = () => K.slice(1).map((k, i) => inizi.filter((a) => a < k && (a >= K[i] || !i)).length);
    const c0 = conta();
    K = K.filter((k, i) => !i || i === K.length - 1 || k === 1 || c0[i] > 0 || (i + 1 < K.length && c0[i + 1] > 0 && k >= 1500));
    const pesi = conta().map((c) => 0.55 + Math.sqrt(c)), somma = pesi.reduce((a, b) => a + b, 0), nome = (k: number) => (k === OGGI ? t.oggi : t.anno(k)), larghi = K.map((k) => misura(nome(k), 14));
    const min = pesi.map((_, i) => (stretto ? 0 : (larghi[i] + larghi[i + 1]) / 2 + 14)), libero = Math.max(0, W - DX - LX - min.reduce((a, b) => a + b, 0) - (stretto ? 0 : larghi[0] / 2)), xs = [LX + (stretto ? 0 : larghi[0] / 2)];
    pesi.forEach((p, i) => xs.push(xs[i] + min[i] + (libero * p) / somma));
    const X = (a: number) => { a = tra(a, K[0], K[K.length - 1]); let i = 0; while (i < K.length - 2 && a >= K[i + 1]) i++; return xs[i] + ((xs[i + 1] - xs[i]) * (a - K[i])) / (K[i + 1] - K[i]); };

    const posti: Disegno['posti'] = new Map(), fermi: Disegno['fermi'] = [];
    let y = 46;
    for (const r of rami) {
      const V = r.f.filter((x) => x.a!.t).sort((a, b) => a.a!.t![0] - b.a!.t![0] || a.a!.t![1] - b.a!.t![1]);
      if (!V.length) continue;
      const da = y, sez = crea('section', 'corsia', '', f, `--k:${r.k};top:${y}px`), h2 = crea('h2', '', r.n, sez);
      y += stretto ? 50 : 14;
      for (const x of V) {
        const [i0, i1] = x.a!.t!, a = X(i0), b = Math.max(10, X(i1) - a), quando = periodo(x.a!.t!) + (D.vere ? '' : ` (${t.stima})`);
        // Le righe: il nome del ramo minore e i suoi concetti, che vanno a capo quando non ci stanno.
        const cap = Math.min(W - LX - DX - 20, 860), lt = misura(x.n, 17, 700), corto = lt + 12 + misura(quando, 13.5, 500) <= cap, nomi = x.f.map((s) => misura(s.n, corpo, 700)), col = Math.min(tel ? 0 : 190, Math.max(0, ...nomi) + 16);
        const voci: { n: string; href?: string; lingua?: string; id: string; c: string; x: number; y: number; ultimo: boolean }[] = [];
        let yy = corto ? 44 : 62, largo = corto ? lt + 12 + misura(quando, 13.5, 500) : Math.max(lt, misura(quando, 13.5, 500)), html = '', strisce = '';
        x.f.forEach((s, n) => {
          const c = s.grigio ? GRIGIO : colore(n), su = yy;
          html += `<b style="--c:${c};top:${yy + 3}px">${pulito(s.n)}</b>`;
          if (tel) yy += riga - 1;
          let q = tel ? col : Math.max(col, nomi[n] + 14);
          s.f.forEach((v, j) => {
            const w = misura(v.n, corpo, 500) + (j < s.f.length - 1 ? 5 : 0);
            if (q > col && q + w > cap) { q = col; yy += riga; }
            voci.push({ n: v.n, href: v.href, lingua: v.lingua, id: v.id, c, x: q, y: yy + 3, ultimo: j === s.f.length - 1 });
            q += w + 7; largo = Math.max(largo, q - 7);
          });
          yy += riga + 10;
          strisce += `<q style="--c:${c};top:${su}px;height:${yy - su - 4}px"></q>`;
        });
        const h = yy, sx = tra(a, LX, Math.max(LX, W - DX - largo - 10));
        for (const v of voci) html += `<${v.href ? 'a' : 'span'}${v.href ? ` href="${pulito(v.href)}"${v.lingua ? ` target="_blank" rel="noopener" hreflang="${v.lingua}"` : ''}` : ''} data-v="${pulito(v.id)}" style="left:${(v.x + 10).toFixed(1)}px;top:${v.y}px">${pulito(v.n)}</${v.href ? 'a' : 'span'}>${v.ultimo ? '' : `<i style="left:${(v.x + 10 + misura(v.n, corpo, 500)).toFixed(1)}px;top:${v.y}px">,</i>`}`;
        const e = crea('div', 'blocco', '', f, `--k:${x.k};left:${sx}px;top:${y}px;width:${largo + 20}px;height:${h}px;--a:${a - sx}px;--b:${b}px`);
        e.dataset.i = String(x.i); e.dataset.n = `2-${x.id}`;
        e.innerHTML = `<u></u><button type="button" class="titolo">${pulito(x.n)}</button><em style="${corto ? `left:${lt + 12}px;top:17px` : 'left:0;top:36px'}">${pulito(quando)}</em>${strisce}${html}`;
        blocchi.set(x.i!, e);
        posti.set(x, { q: [0, y, W, h], s: corpo / 13 });
        y += h + 18;
      }
      sez.style.height = `${y - da}px`;
      fermi.push({ e: h2, da, a: y - da - h2.offsetHeight - 22, su: 46 });
      posti.set(r, { q: [0, da, W, y - da] });
      y += 10;
    }
    const asse = crea('div', 'asse', '', f);
    let fine = -99;
    const visti = K.map((_, i) => i).filter((i) => { const s = xs[i] - larghi[i] / 2; if (stretto && i && i < K.length - 1 && (s < fine + 12 || xs[i] + larghi[i] / 2 > xs.at(-1)! - larghi.at(-1)! - 12)) return false; fine = (i ? xs[i] + larghi[i] / 2 : xs[0] + larghi[0]); return true; });
    for (const i of visti) crea('span', i === K.length - 1 ? 'fine' : !i && stretto ? 'primo' : '', nome(K[i]), asse, `left:${xs[i]}px`);
    f.insertAdjacentHTML('afterbegin', xs.map((x) => `<s style="left:${x}px;height:${y}px"></s>`).join(''));
    fermi.push({ e: asse, da: 0, a: y, su: 0 });
    segna(op.scelto());
    return { w: W, h: y + 20, posti, lungo: true, fermi };
  }, op.quando);
  return { ...F, vai(n, subito, segnato) { cercato = segnato; F.vai(n, subito, segnato); segna(op.scelto()); } };
}
