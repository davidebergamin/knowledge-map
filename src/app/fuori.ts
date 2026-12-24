// I conti fuori dalla pagina, che intanto continua a muoversi.
import { prepara, type Carattere, type Lettera } from './calcola';
import { misura } from './misure';

const qui = self as unknown as { fonts: FontFaceSet; postMessage(m: unknown): void; onmessage: (e: MessageEvent<Carattere | Lettera>) => void };
qui.onmessage = async ({ data }) => {
  if ('X' in data) return qui.postMessage(prepara(data.X, data.m));
  try {
    await Promise.all(data.facce.map(async ({ src, ...come }) => { const f = new FontFace('Gabarito Variable', src, come); qui.fonts.add(await f.load()); }));
    qui.postMessage(data.prova.every(([s, peso, w]) => Math.abs(misura(s, 100, peso) - w) < 0.5));
  } catch { qui.postMessage(false); }
};
