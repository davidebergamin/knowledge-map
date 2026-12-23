// Schermi stretti: la stessa mappa sta tutta nello schermo, si sposta con un dito e si ingrandisce con due.
export function muovi(mappa: HTMLElement, corpo: () => number) {
  const stretto = matchMedia('(max-width: 859px)');
  const foglio = mappa.querySelector<HTMLElement>('.foglio')!;
  const bottoni = [...document.querySelectorAll<HTMLButtonElement>('[data-zoom]')];
  const MASSIMO = 6, LEGGIBILE = 15;
  const dita = new Map<number, { x: number; y: number }>();
  let z = 1, x = 0, y = 0, mosso = false, ultimo = { quando: 0, x: 0, y: 0 };

  const vicino = () => Math.min(MASSIMO, Math.max(1.6, LEGGIBILE / corpo()));
  function metti(nz: number, nx: number, ny: number, dolce = false) {
    const { clientWidth: w, clientHeight: h } = mappa;
    z = Math.min(MASSIMO, Math.max(1, nz));
    x = Math.min(0, Math.max(w - w * z, nx));
    y = Math.min(0, Math.max(h - h * z, ny));
    foglio.classList.toggle('dolce', dolce);
    foglio.style.transform = z === 1 ? '' : `translate(${x}px, ${y}px) scale(${z})`;
    bottoni[0].disabled = z >= MASSIMO;
    bottoni[1].disabled = z <= 1;
  }
  // Ingrandisce tenendo fermo il punto (px, py) dello schermo.
  function ingrandisci(nz: number, px = mappa.clientWidth / 2, py = mappa.clientHeight / 2, dolce = false) {
    nz = Math.min(MASSIMO, Math.max(1, nz));
    metti(nz, px - ((px - x) / z) * nz, py - ((py - y) / z) * nz, dolce);
  }
  function inquadra(el: Element, nz: number, dolce = false) {
    const m = mappa.getBoundingClientRect(), r = el.getBoundingClientRect();
    const cx = (r.left + r.width / 2 - m.left - x) / z, cy = (r.top + r.height / 2 - m.top - y) / z;
    metti(nz, m.width / 2 - cx * nz, m.height / 2 - cy * nz, dolce);
  }
  const punto = (e: { clientX: number; clientY: number }) => {
    const m = mappa.getBoundingClientRect();
    return { x: e.clientX - m.left, y: e.clientY - m.top };
  };
  const misura = () => {
    const [a, b = a] = [...dita.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
  };

  mappa.addEventListener('pointerdown', (e) => {
    if (!stretto.matches) return;
    if (!dita.size) mosso = false;
    dita.set(e.pointerId, punto(e));
  });
  addEventListener('pointermove', (e) => {
    const prima = dita.get(e.pointerId);
    if (!prima) return;
    const ora = punto(e);
    // Un tocco trema sempre un po': sotto gli 8 pixel non è uno spostamento.
    if (!mosso && dita.size === 1 && Math.hypot(ora.x - prima.x, ora.y - prima.y) < 8) return;
    const a = misura();
    dita.set(e.pointerId, ora);
    const b = misura();
    if (!mosso) { mosso = true; return; }
    const nz = Math.min(MASSIMO, Math.max(1, a.d > 0 ? (z * b.d) / a.d : z));
    metti(nz, b.x - ((a.x - x) / z) * nz, b.y - ((a.y - y) / z) * nz);
  });
  const alza = (e: PointerEvent) => { dita.delete(e.pointerId); };
  addEventListener('pointerup', alza);
  addEventListener('pointercancel', alza);
  mappa.addEventListener('dragstart', (e) => stretto.matches && e.preventDefault());

  // Un nome si apre al primo tocco. Da lontano i nomi sono piccoli: vale anche toccare lì accanto, e nel vuoto si avvicina.
  const accanto = (e: MouseEvent) => [...foglio.querySelectorAll<HTMLElement>('li a')].map((a) => {
    const r = a.getBoundingClientRect();
    return { a, d: Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)) };
  }).sort((p, q) => p.d - q.d)[0];
  mappa.addEventListener('click', (e) => {
    if (!stretto.matches || !e.detail) return;
    const ferma = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (mosso) return ferma();
    if ((e.target as HTMLElement).closest('a')) return;
    const p = punto(e), v = accanto(e);
    if (v && v.d < 16) return v.a.click();
    if (corpo() * z < 11) return ingrandisci(vicino(), p.x, p.y, true);
    if (e.timeStamp - ultimo.quando < 350 && Math.hypot(p.x - ultimo.x, p.y - ultimo.y) < 30) ingrandisci(z >= MASSIMO ? 1 : z * 2, p.x, p.y, true);
    ultimo = { quando: e.timeStamp, ...p };
  }, true);
  mappa.addEventListener('wheel', (e) => {
    if (!stretto.matches) return;
    e.preventDefault();
    const p = punto(e);
    ingrandisci(z * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), p.x, p.y);
  }, { passive: false });
  bottoni.forEach((b) => b.addEventListener('click', () => ingrandisci(z * Number(b.dataset.zoom), undefined, undefined, true)));
  mappa.addEventListener('focusin', (e) => {
    const el = e.target as HTMLElement;
    if (stretto.matches && el.closest('.foglio') && el.matches(':focus-visible')) { mappa.scrollTo(0, 0); inquadra(el, Math.max(z, vicino()), true); }
  });
  // Chi arriva da un link a un punto della mappa lo trova già davanti.
  function arriva() {
    const el = stretto.matches && location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    mappa.scrollTo(0, 0);
    if (el && foglio.contains(el)) inquadra(el, vicino());
  }
  arriva();
  addEventListener('hashchange', arriva);
  addEventListener('resize', () => (stretto.matches ? metti(z, x, y) : metti(1, 0, 0)));
}
