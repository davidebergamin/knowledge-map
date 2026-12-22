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
