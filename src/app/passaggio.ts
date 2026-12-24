// Il passaggio da un disegno all'altro: quello che si tocca cresce e diventa il centro, e il suo mondo gli si apre intorno.
// Tornando indietro il centro rientra al suo posto. Le parti che si muovono le sposta la scheda grafica: restano fluide anche mentre si prepara il disegno nuovo.
import { crea } from './mondo';
import { dividi } from './posa';
import { corpoCentro } from './raggiera';

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const ESCE = 'cubic-bezier(.45,.05,.35,1)', ENTRA = 'cubic-bezier(.22,.8,.28,1)', DURA = 640;
type Punto = [number, number];
const attendi = (ms: number) => new Promise((r) => setTimeout(r, ms));
const quadro = () => new Promise((r) => requestAnimationFrame(r));
/** Lo stato in cui il punto `a` della carta si vede in `b`, con la carta ingrandita di `s`. */
const porta = (s: number, a: Punto, b: Punto) => ({ translate: `${b[0] - s * a[0]}px ${b[1] - s * a[1]}px`, scale: String(s) });
const FERMO = { translate: '0px 0px', scale: '1' };

/** L'indirizzo di quello che sta al centro, senza la vista: serve a ritrovarlo nell'altro disegno. */
export const canone = (h: string) => { const u = new URL(h, location.href); return u.pathname.replace(/\/(percorso|path)\/$/, '/') + (/\/(percorso|path)\/$/.test(u.pathname) ? '' : decodeURIComponent(u.hash)); };

let turno = 0;
/** Porta la scena dal disegno di `da` a quello di `a`. `disegna` fa il disegno nuovo. */
export async function passaggio(scena: HTMLElement, da: string, a: string, disegna: () => void, pronti?: Promise<unknown>) {
  const io = ++turno, box = scena.getBoundingClientRect(), vecchia = scena.querySelector<HTMLElement>('.mondo:not(.va)');
  const pulisci = () => { scena.querySelectorAll('.va').forEach((e) => e.remove()); };
  scena.querySelectorAll('.ponte').forEach((e) => e.remove());
  if (quieto.matches || !vecchia || document.hidden) {
    await pronti;
    if (io !== turno) return;
    pulisci(); disegna();
    if (!quieto.matches) scena.querySelector('.mondo')?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
    return;
  }
  pulisci();
  const riquadro = (e: Element) => { const r = e.getBoundingClientRect(), s = scena.getBoundingClientRect(); return { c: [r.left + r.width / 2 - s.left, r.top + r.height / 2 - s.top] as Punto, w: r.width, h: r.height }; };
  const nome = (m: Element, h: string) => { const T = [...m.querySelectorAll<HTMLAnchorElement>('a:not([target])')].filter((e) => canone(e.href) === h); return T.find((e) => e.classList.contains('nodo')) ?? T[0]; };
  const cuore = vecchia.querySelector<HTMLElement>('.radice')!, R0 = riquadro(cuore), mezzo: Punto = [box.width / 2, box.height / 2];
  const A = canone(a), DA = canone(da), toccato = A === DA ? undefined : nome(vecchia, A), T = toccato && riquadro(toccato);

  // 1. Il disegno di prima si allontana subito, senza aspettare niente.
  vecchia.classList.add('va');
  let ponte: HTMLElement | undefined, qui: Punto = R0.c, largo = Math.min(R0.w, box.height * 0.3);
  if (toccato && T) {
    largo = Math.max(56, Math.min(largo, 130));
    const testo = toccato.textContent!.replace(/\s+/g, ' ').trim(), righe = dividi(testo, 3);
    ponte = crea('div', 'radice ponte', righe.join('\n'), scena, `--k:${toccato.style.getPropertyValue('--k')};width:${largo}px;height:${largo}px;font-size:${corpoCentro(righe, largo)}px`);
    qui = mezzo;
    ponte.animate([{ ...porta(Math.max(0.12, T.h / largo), [largo / 2, largo / 2], T.c), opacity: 0 }, { opacity: 1, offset: 0.35 }, { ...porta(1, [largo / 2, largo / 2], mezzo), opacity: 1 }], { duration: 440, easing: ESCE, fill: 'forwards' });
    vecchia.animate([{ ...FERMO, opacity: 1 }, { ...porta(1.9, T.c, mezzo), opacity: 0 }], { duration: 440, easing: ESCE, fill: 'forwards' });
  } else {
    // Il centro resta: è da lì che si riparte.
    if (DA !== '' && R0.w > 20) {
      ponte = cuore.cloneNode(true) as HTMLElement;
      ponte.classList.add('ponte'); ponte.style.scale = '';
      const s = R0.w / parseFloat(cuore.style.width);
      Object.assign(ponte.style, { left: '0', top: '0', width: `${R0.w}px`, height: `${R0.w}px`, fontSize: `${parseFloat(cuore.style.fontSize) * s}px` });
      largo = R0.w; scena.append(ponte);
      ponte.style.translate = porta(1, [largo / 2, largo / 2], qui).translate;
    }
    vecchia.animate([{ ...FERMO, opacity: 1 }, { ...porta(0.72, R0.c, R0.c), opacity: 0 }], { duration: 380, easing: ESCE, fill: 'forwards' });
  }
  await quadro(); await quadro();
  // Se i conti durano, il centro respira: si capisce che sta arrivando.
  const lento = setTimeout(() => ponte?.classList.add('respira'), 620);
  await Promise.all([pronti, attendi(toccato ? 170 : 120)]).finally(() => clearTimeout(lento));
  if (io !== turno) return;

  // 2. Si disegna, e il disegno nuovo si apre intorno al centro.
  disegna();
  const nuova = scena.querySelector<HTMLElement>('.mondo:not(.va)');
  if (!nuova) return pulisci();
  const centro = riquadro(nuova.querySelector('.radice')!), posto = toccato || A === DA ? undefined : nome(nuova, DA), P = posto && riquadro(posto);
  const arriva = P ?? centro, s0 = toccato ? 0.5 : P ? 1.7 : A === DA ? 0.9 : 1.12, legato = !!toccato || !!P || A === DA;
  const anima: KeyframeAnimationOptions = { duration: DURA, easing: ENTRA };
  nuova.animate([{ ...porta(s0, arriva.c, legato ? qui : arriva.c), opacity: 0 }, { opacity: 1, offset: 0.55 }, { ...FERMO, opacity: 1 }], anima);
  if (ponte) {
    const fine = P ? Math.max(0.05, P.h / largo) : centro.w / largo, m: Punto = [largo / 2, largo / 2];
    const inizio = getComputedStyle(ponte), parte = { translate: inizio.translate, scale: inizio.scale === 'none' ? '1' : inizio.scale, opacity: inizio.opacity };
    ponte.getAnimations().forEach((x) => x.cancel());
    if (legato) ponte.animate([parte, { opacity: 1, offset: 0.4 }, { ...porta(fine, m, arriva.c), opacity: 0 }], anima).finished.then(() => ponte!.remove(), () => {});
    else ponte.animate([parte, { ...parte, opacity: 0 }], { duration: 300 }).finished.then(() => ponte!.remove(), () => {});
  }
  document.querySelectorAll('#dove, #numeri').forEach((e) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' }));
  await attendi(420);
  if (io === turno) pulisci();
}
/** Il primo disegno, appena si apre il sito. */
export function comincia(scena: HTMLElement) {
  if (quieto.matches) return;
  const m = scena.querySelector<HTMLElement>('.mondo'), r = m?.querySelector('.radice')?.getBoundingClientRect(), b = scena.getBoundingClientRect();
  if (m && r) { const c: Punto = [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; m.animate([{ ...porta(0.82, c, c), opacity: 0 }, { ...FERMO, opacity: 1 }], { duration: 900, easing: ENTRA }); }
}
