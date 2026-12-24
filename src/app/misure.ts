// Quanto sono larghi i nomi. Serve anche ai conti fatti fuori dalla pagina: qui niente che dipenda da lei.
const penna = (typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')).getContext('2d') as CanvasRenderingContext2D, larghe = new Map<string, number>();
export const misura = (s: string, corpo: number, peso = 600) => {
  const c = peso + s;
  let w = larghe.get(c);
  if (w === undefined) { penna.font = `${peso} 20px 'Gabarito Variable', system-ui, sans-serif`; larghe.set(c, (w = penna.measureText(s).width / 20)); }
  return w * corpo;
};
/** Lo schermo di un telefono, dritto o girato. */
export const piccolo = (W: number, H: number) => W < 700 || H < 430;
export const tra = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
