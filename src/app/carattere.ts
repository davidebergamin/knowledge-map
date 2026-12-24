// Il carattere della pagina, anche per i conti e i disegni fatti fuori da lei.
import type { Carattere } from './calcola';
import { misura } from './misure';

/** Accende un aiutante con il carattere della pagina. Se non riesce, o se da lui i nomi sono larghi diversi, rende `undefined` e si lavora qui. */
export const accendi = (nasce: () => Worker) => new Promise<Worker | undefined>((ok) => {
  try {
    const facce: Carattere['facce'] = [];
    for (const f of document.styleSheets) for (const r of f.cssRules) if (r instanceof CSSFontFaceRule && /Gabarito/.test(r.style.getPropertyValue('font-family'))) {
      const p = (n: string) => r.style.getPropertyValue(n), src = p('src').replace(/url\("?([^")]+)"?\)/g, (_, u) => `url("${new URL(u, f.href ?? location.href)}")`);
      facce.push({ src, weight: p('font-weight'), unicodeRange: p('unicode-range') });
    }
    const w = nasce();
    w.onerror = () => ok(undefined);
    w.onmessage = ({ data }) => { if (data) ok(w); else { w.terminate(); ok(undefined); } };
    w.postMessage({ facce, prova: ([['Matematica e informatica', 700], ['Equazioni differenziali', 500]] as [string, number][]).map(([s, p]) => [s, p, misura(s, 100, p)]) } satisfies Carattere);
  } catch { ok(undefined); }
});
/** Dalla parte dell'aiutante: carica il carattere e dice se i nomi sono larghi come nella pagina. */
export async function carica({ facce, prova }: Carattere): Promise<boolean> {
  try {
    await Promise.all(facce.map(async ({ src, ...come }) => { const f = new FontFace('Gabarito Variable', src, come); (self as unknown as { fonts: FontFaceSet }).fonts.add(await f.load()); }));
    return prova.every(([s, peso, w]) => Math.abs(misura(s, 100, peso) - w) < 0.5);
  } catch { return false; }
}
