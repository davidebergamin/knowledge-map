// Dipinge fuori dalla pagina, che intanto continua a muoversi: riceve i disegni aperti, poi uno scatto alla volta, e rende le immagini.
import type { Carattere } from './calcola';
import { carica } from './carattere';
import { pittoreDi, scatta, type Colori, type Pittore, type Scatto } from './pittori';

export interface Tema { id: number; colori: Colori }
export interface Ordine { id: number; s: Scatto }
export interface Basta { basta: number }
const qui = self as unknown as { postMessage(m: unknown, t?: Transferable[]): void; onmessage: (e: MessageEvent<Carattere | Tema | Ordine | Basta>) => void };
const temi = new Map<number, Pick<Pittore, 'dipingi'>>(), tela = new OffscreenCanvas(1, 1), g = tela.getContext('2d')!;
qui.onmessage = async ({ data }) => {
  if ('facce' in data) return qui.postMessage(await carica(data));
  if ('basta' in data) return void temi.delete(data.basta);
  if ('colori' in data) return void temi.set(data.id, pittoreDi(data.colori));
  const { s, id } = data;
  tela.width = Math.round(s.W * s.dpr); tela.height = Math.round(s.H * s.dpr);
  scatta(temi.get(id)!, g, s);
  const immagine = tela.transferToImageBitmap();
  qui.postMessage(immagine, [immagine]);
};
