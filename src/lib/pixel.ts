// Piccoli aiuti per disegnare in pixel dentro gli SVG.

/** Righe tipo '..##..' → un solo path di quadratini, da usare con shape-rendering: crispEdges. */
export function pathDaRighe(righe: string[], lato = 1, x0 = 0, y0 = 0) {
  let d = '';
  righe.forEach((riga, y) => {
    [...riga].forEach((c, x) => {
      if (c === '#') d += `M${x0 + x * lato} ${y0 + y * lato}h${lato}v${lato}h-${lato}z`;
    });
  });
  return d;
}

/** Generatore pseudo-casuale con seme: le stelle e le foglie restano uguali a ogni build. */
export function casuale(seme: number) {
  let s = seme >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Colori del crepuscolo, dall'alto verso l'orizzonte. */
export const CREPUSCOLO = ['#211c48', '#2a2257', '#3a2a6a', '#553379', '#7a3f86', '#a44f87', '#d0707f', '#ec9a76'];

/**
 * Cielo a fasce di colore, con una retinatura a scacchi dove una fascia passa
 * all'altra (come nei giochi a 16 colori). `fasce` dice a che altezza (0-1)
 * comincia ogni colore. Restituisce un path per colore.
 */
export function cieloAFasce(L: number, H: number, P: number, fasce: number[], colori = CREPUSCOLO, retina = true) {
  const r = (x: number, y: number) => `M${x * P} ${y * P}h${P}v${P}h-${P}z`;
  const path = colori.map(() => '');
  for (let y = 0; y < H; y++) {
    const t = y / H;
    let i = 0;
    while (i + 1 < fasce.length && t >= fasce[i + 1]) i++;
    const inizioProssima = fasce[i + 1] ?? 2;
    // Nelle due righe prima della fascia successiva il colore nuovo entra a puntini:
    // prima uno su quattro, poi uno su due.
    const verso = retina && i + 1 < colori.length ? Math.round((inizioProssima - (y + 1) / H) * H) : 99;
    for (let x = 0; x < L; x++) {
      const nuovo = verso === 0 ? (x + y) % 2 === 0 : verso === 1 ? x % 4 === (y % 2) * 2 : false;
      const c = nuovo ? i + 1 : i;
      path[c] += r(x, y);
    }
  }
  return colori.map((colore, i) => ({ colore, d: path[i] })).filter((p) => p.d);
}
