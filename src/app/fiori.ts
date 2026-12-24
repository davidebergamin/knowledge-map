// I concetti di un argomento solo gli stanno intorno come i petali di un fiore: un disco in 2D, una sfera in 3D. Lo usa anche tools/graph.mjs, per lasciare il posto.
const ORO = Math.PI * (3 - Math.sqrt(5)), PASSO = 5.4, CUORE = 9;
/** Quanto è largo il fiore di un argomento con `n` concetti. */
export const largo = (n: number, dim: number) => CUORE + PASSO * Math.sqrt(n + 0.6) * (dim === 2 ? 1 : 0.62);
/** Dove sta ogni petalo rispetto al centro. Chi è vicino nell'elenco resta vicino: ogni ramo dell'argomento è uno spicchio. */
export function fiore(n: number, dim: number): number[][] {
  const p: number[][] = [];
  for (let k = 0; k < n; k++) {
    const a = k * ORO;
    if (dim === 2) { const r = CUORE + PASSO * Math.sqrt(k + 0.6); p.push([Math.cos(a) * r, Math.sin(a) * r, 0]); continue; }
    const z = 1 - (2 * k + 1) / n, s = Math.sqrt(1 - z * z), r = largo(n, 3);
    p.push([Math.cos(a) * s * r, Math.sin(a) * s * r, z * r]);
  }
  return p.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
}
