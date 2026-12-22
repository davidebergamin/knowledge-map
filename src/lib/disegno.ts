// Disegna l'arcipelago, un pixel alla volta, su un canvas. Niente immagini: tutto nasce da qui.
import { casuale } from './pixel';

export type Isola = { id: string; nome: string; colore: string; cx: number; cy: number; w: number; h: number; eroe: [number, number]; fatti: number; totale: number };
export type Luogo = { chiave: string; x: number; y: number; ramo: string; fatto: boolean };
export type Mondo = { isole: Isola[]; punti: Luogo[]; sentieri: [string, string][]; rotte: { da: string; a: string; quanti: number }[] };

export const BORDO = 60; // mare in più attorno al mondo, già disegnato
const MARE = ['#1d2350', '#212b5e', '#26386f', '#2b4b82', '#347098', '#4d9fae', '#86cdbf'];

type Bioma = { terra: string[]; orlo: string; roccia: string[]; via: string; viaScura: string; piante: string[]; fitto?: number };
const BIOMI: Record<string, Bioma> = {
  macchina: { terra: ['#b9743f', '#c98549', '#d89a5a'], orlo: '#edb877', roccia: ['#6e3f35', '#8a4f3b', '#4d2c33'], via: '#efd3a0', viaScura: '#a8683b', piante: ['autunno', 'autunno', 'autunno', 'cespuglioA', 'cespuglioA', 'sasso', 'sasso', 'ingranaggio'] },
  linguaggi: { terra: ['#4f8a3f', '#5f9c47', '#74b052'], orlo: '#a5cf67', roccia: ['#6a4a3a', '#83604a', '#483338'], via: '#e6d29a', viaScura: '#43753a', piante: ['tondo', 'tondo', 'tondo', 'cespuglio', 'fiori', 'fiori'] },
  algoritmi: { terra: ['#2c7f78', '#36938a', '#48aa9c'], orlo: '#7fd0b8', roccia: ['#34505c', '#446a72', '#253a4a'], via: '#d9e2b4', viaScura: '#256a66', piante: ['cono', 'cono', 'cono', 'cubo', 'cespuglioT'] },
  teoria: { terra: ['#b9c9e6', '#cfdcf1', '#e4edf9'], orlo: '#ffffff', roccia: ['#55629a', '#6f7fb5', '#3b4478'], via: '#8f9fd0', viaScura: '#a3b2da', piante: ['pinoN', 'pinoN', 'sassoN'], fitto: 14 },
  sistema: { terra: ['#74508c', '#84609c', '#9873ae'], orlo: '#c39ad0', roccia: ['#43325f', '#574274', '#2e2248'], via: '#dcc6e0', viaScura: '#5f4076', piante: ['viola', 'viola', 'fungo', 'fungo', 'sassoV'] },
  reti: { terra: ['#dfc184', '#ead097', '#f3dfae'], orlo: '#fdf0c8', roccia: ['#a57c54', '#bf9666', '#7b5a48'], via: '#b98f5e', viaScura: '#cfae72', piante: ['palma', 'palma', 'conchiglia', 'cespuglio', 'palma'] },
  dati: { terra: ['#cf9f33', '#dcb044', '#e8c25a'], orlo: '#f8dc82', roccia: ['#7a552c', '#966a35', '#553a2c'], via: '#fbeebd', viaScura: '#b18428', piante: ['grano', 'grano', 'grano', 'balla', 'tondo'] },
  sicurezza: { terra: ['#9c3f4c', '#b04c57', '#c46067'], orlo: '#e58c86', roccia: ['#532a3e', '#6d374a', '#391f33'], via: '#f0cbb0', viaScura: '#833341', piante: ['acero', 'acero', 'sassoR', 'cespuglioR'] },
  ia: { terra: ['#77a35a', '#88b366', '#9bc276'], orlo: '#cfe39a', roccia: ['#6b4668', '#84597c', '#49304f'], via: '#f6e0d6', viaScura: '#648d4d', piante: ['ciliegio', 'ciliegio', 'ciliegio', 'petali', 'petali'] },
  vetta: { terra: ['#8e8a5a', '#a19c66', '#b5b077'], orlo: '#dcd49a', roccia: ['#54506a', '#6b6780', '#3a3750'], via: '#f1e2ad', viaScura: '#78754c', piante: ['pino', 'pino', 'sasso', 'cespuglio'] },
};

const rgbCache = new Map<string, [number, number, number]>();
function rgb(c: string) {
  let v = rgbCache.get(c);
  if (!v) {
    const n = parseInt(c.slice(1), 16);
    v = [n >> 16, (n >> 8) & 255, n & 255];
    rgbCache.set(c, v);
  }
  return v;
}

/** Una tela di pixel con i pochi attrezzi che servono: punto, rettangolo, disco. */
export class Tela {
  dati: ImageData;
  constructor(public L: number, public H: number) {
    this.dati = new ImageData(L, H);
  }
  p(x: number, y: number, c: string) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.L || y >= this.H) return;
    const i = (y * this.L + x) * 4;
    const [r, g, b] = rgb(c);
    const d = this.dati.data;
    d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
  }
  scurisci(x: number, y: number, f: number) {
    if (x < 0 || y < 0 || x >= this.L || y >= this.H) return;
    const i = (Math.round(y) * this.L + Math.round(x)) * 4;
    const d = this.dati.data;
    d[i] *= f; d[i + 1] *= f; d[i + 2] *= f * 1.06;
  }
  r(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c);
  }
  /** Palla ombreggiata: luce da in alto a sinistra, quattro toni con il bordo a puntini. */
  palla(cx: number, cy: number, rx: number, ry: number, toni: string[], caso: () => number) {
    for (let y = -Math.ceil(ry); y <= ry; y++)
      for (let x = -Math.ceil(rx); x <= rx; x++) {
        const d = (x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2;
        if (d > 1) continue;
        const luce = (-x / rx) * 0.45 + (-y / ry) * 0.75 + (caso() - 0.5) * 0.5;
        this.p(cx + x, cy + y, toni[luce > 0.55 ? 3 : luce > 0.05 ? 2 : luce > -0.5 ? 1 : 0]);
      }
  }
  ombra(cx: number, cy: number, rx: number, ry: number) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / (rx + 0.2)) ** 2 + (y / (ry + 0.2)) ** 2 <= 1) this.scurisci(cx + x, cy + y, 0.72);
  }
  canvas() {
    const c = document.createElement('canvas');
    c.width = this.L;
    c.height = this.H;
    c.getContext('2d')!.putImageData(this.dati, 0, 0);
    return c;
  }
}

/** Rumore morbido, sempre uguale a parità di punto. */
export function rumore(x: number, y: number, seme: number) {
  const h = (a: number, b: number) => {
    let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(seme, 1274126177);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const s = (t: number) => t * t * (3 - 2 * t);
  const u = s(x - x0), v = s(y - y0);
  return (h(x0, y0) * (1 - u) + h(x0 + 1, y0) * u) * (1 - v) + (h(x0, y0 + 1) * (1 - u) + h(x0 + 1, y0 + 1) * u) * v;
}

// ---- Piante e cose piccole. x,y è il punto a terra. ----
const CHIOME: Record<string, string[]> = {
  tondo: ['#28552f', '#377039', '#4d8f43', '#7db859'],
  autunno: ['#8a3b26', '#b4522b', '#d9763a', '#f2a553'],
  viola: ['#3f2a63', '#5b3c86', '#7d57ab', '#ac83cf'],
  acero: ['#6b1f33', '#94303f', '#c04a4b', '#ec7a5c'],
  ciliegio: ['#a94f7d', '#cf6f97', '#ec9bb8', '#ffd0dd'],
};
export function pianta(t: Tela, tipo: string, x: number, y: number, caso: () => number) {
  if (CHIOME[tipo]) {
    const g = 4 + Math.floor(caso() * 2.6);
    t.ombra(x + 1, y, g, 2);
    t.r(x - 1, y - 4, 2, 5, '#4a3030');
    t.p(x, y - 3, '#6e4838');
    t.palla(x, y - 4 - g, g, g - 0.6, CHIOME[tipo], caso);
    if (caso() > 0.4) t.palla(x + (caso() > 0.5 ? g - 1 : 1 - g), y - 3 - g + 1, g - 2, g - 2.4, CHIOME[tipo], caso);
    return;
  }
  const pino = (toni: string[], neve: boolean) => {
    t.ombra(x + 1, y, 4, 2);
    t.r(x - 1, y - 2, 2, 3, '#4a3340');
    for (let k = 0; k < 13; k++) {
      const w = Math.floor((k % 5) * 0.9 + k * 0.22 + 0.6);
      for (let i = -w; i <= w; i++) t.p(x + i, y - 15 + k, neve && k % 5 < 2 ? '#f6fbff' : i < 0 ? toni[2] : i === w ? toni[0] : toni[1]);
    }
  };
  const cesp = (toni: string[]) => { t.ombra(x, y, 3, 1); t.palla(x, y - 2, 3, 2, toni, caso); };
  const sasso = (a: string, b: string, c: string) => { t.ombra(x + 1, y, 3, 1); t.r(x - 2, y - 2, 5, 3, b); t.r(x - 1, y - 3, 3, 1, a); t.p(x - 2, y - 2, a); t.r(x - 1, y, 4, 1, c); };
  switch (tipo) {
    case 'pino': return pino(['#23453a', '#2f5f49', '#44805a'], false);
    case 'pinoN': return pino(['#38517f', '#48689a', '#6488b5'], true);
    case 'cono': {
      t.ombra(x + 1, y, 4, 2);
      for (let k = 0; k < 14; k++) { const w = Math.floor(k / 3.2); for (let i = -w; i <= w; i++) t.p(x + i, y - 14 + k, i < 0 ? '#5cc2a4' : i === w ? '#164b52' : '#2a7f79'); }
      return;
    }
    case 'cubo': t.ombra(x + 2, y, 5, 2); t.r(x - 4, y - 6, 8, 7, '#1f6366'); t.r(x - 4, y - 9, 8, 4, '#6fd0b4'); t.r(x - 4, y - 5, 3, 6, '#2f8a83'); return;
    case 'cespuglio': return cesp(['#2d5c33', '#3f7a3b', '#5a9a47', '#86bf5c']);
    case 'cespuglioA': return cesp(['#7d4a25', '#a4672c', '#c98a3a', '#eab65a']);
    case 'cespuglioT': return cesp(['#17535a', '#23706f', '#3a9a8c', '#7cd0b0']);
    case 'cespuglioR': return cesp(['#5c2136', '#7f3042', '#a8484e', '#d9776a']);
    case 'sasso': return sasso('#b4a99a', '#8d8380', '#5f5764');
    case 'sassoN': return sasso('#f4f9ff', '#9daccf', '#6b7ab0');
    case 'sassoV': return sasso('#b39bc4', '#7d6697', '#54406f');
    case 'sassoR': return sasso('#c9908a', '#8f5560', '#5f3347');
    case 'ingranaggio': t.ombra(x, y, 4, 1); t.r(x - 3, y - 5, 7, 5, '#7f8794'); t.r(x - 2, y - 6, 5, 7, '#a9b2bd'); t.r(x - 1, y - 4, 3, 3, '#4d5464'); t.p(x - 2, y - 6, '#dfe6ea'); return;
    case 'fiori': for (let k = 0; k < 6; k++) { const a = x - 4 + Math.floor(caso() * 9), b = y - 3 + Math.floor(caso() * 5); t.p(a, b + 1, '#3a7038'); t.p(a, b, ['#fff3b8', '#ffb3c1', '#ffffff', '#ffd45c'][k % 4]); } return;
    case 'petali': for (let k = 0; k < 7; k++) t.p(x - 5 + Math.floor(caso() * 11), y - 3 + Math.floor(caso() * 6), k % 2 ? '#ffd0dd' : '#ec9bb8'); return;
    case 'fungo': t.ombra(x, y, 2, 1); t.r(x - 1, y - 2, 2, 3, '#efe0d0'); t.r(x - 3, y - 5, 6, 3, '#d8577a'); t.r(x - 2, y - 6, 4, 1, '#f07f98'); t.p(x - 2, y - 4, '#ffffff'); t.p(x + 1, y - 5, '#ffffff'); return;
    case 'conchiglia': t.r(x - 1, y - 1, 3, 2, '#f7a8a0'); t.p(x, y - 2, '#fff0e8'); return;
    case 'palma': {
      const s = caso() > 0.5 ? 1 : -1;
      t.ombra(x + 2, y, 4, 1);
      for (let k = 0; k < 11; k++) { const a = x + Math.round((s * k * k) / 45); t.p(a, y - k, k % 3 ? '#8a5f3f' : '#6a4433'); t.p(a + 1, y - k, '#a9774b'); }
      const a = x + s * 2, b = y - 11;
      for (const [dx, dy] of [[-1, 0], [1, 0], [-1, -0.7], [1, -0.7], [-0.6, 0.9], [0.6, 0.9]]) for (let k = 0; k < 7; k++) { const q = Math.round(b + dy * k * 0.6 + (k * k) / 14); t.p(a + dx * k, q, k < 3 ? '#4f9a4a' : '#2f7a48'); t.p(a + dx * k, q - 1, '#86c45c'); }
      t.p(a, b + 1, '#6a4433'); t.p(a + 1, b + 1, '#6a4433');
      return;
    }
    case 'grano': for (let k = -4; k <= 4; k += 2) { t.r(x + k, y - 5 + (k % 4 ? 1 : 0), 1, 5, '#a87722'); t.r(x + k, y - 7 + (k % 4 ? 1 : 0), 1, 3, '#ffe48a'); t.p(x + k + 1, y - 6, '#eabf4a'); } return;
    case 'balla': t.ombra(x + 1, y, 4, 1); t.r(x - 4, y - 5, 8, 6, '#c08a2c'); t.r(x - 4, y - 5, 8, 2, '#f1cf6a'); t.r(x - 1, y - 5, 1, 6, '#8a5d24'); t.r(x + 2, y - 5, 1, 6, '#8a5d24'); return;
  }
}

// ---- Monumenti: uno per isola. x,y è il centro della base. ----
function mattoni(t: Tela, x: number, y: number, w: number, h: number, chiaro: string, medio: string, scuro: string) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const fuga = j % 4 === 3 || (i + (Math.floor(j / 4) % 2) * 3) % 6 === 5;
    t.p(x + i, y + j, i < 2 ? chiaro : i >= w - 3 ? scuro : fuga ? scuro : medio);
  }
}
const LUCE = '#ffd978';
export function monumento(t: Tela, id: string, x: number, y: number, caso: () => number) {
  const finestra = (a: number, b: number, w = 2, h = 3) => { t.r(a - 1, b - 1, w + 2, h + 2, '#33223a'); t.r(a, b, w, h, LUCE); };
  switch (id) {
    case 'macchina': { // officina con orologio e ciminiera
      t.ombra(x + 2, y, 27, 4);
      mattoni(t, x - 24, y - 17, 46, 18, '#e0a06a', '#b06a48', '#7c4438');
      for (let k = 0; k < 3; k++) for (let j = 0; j < 9; j++) t.r(x - 24 + k * 10, y - 18 - j, 10 - j, 1, j > 6 ? '#5b6a85' : j % 3 === 2 ? '#465270' : '#6d7f9b');
      for (let k = 0; k < 3; k++) finestra(x - 20 + k * 9, y - 12, 4, 5);
      t.r(x + 1, y - 9, 6, 10, '#33223a'); t.r(x + 2, y - 8, 4, 9, '#7a4a35');
      mattoni(t, x + 8, y - 36, 14, 37, '#eab07a', '#bd7550', '#824a3c');
      t.r(x + 6, y - 38, 18, 3, '#6d7f9b'); t.r(x + 8, y - 41, 14, 3, '#5b6a85'); t.r(x + 13, y - 45, 4, 4, '#465270');
      t.palla(x + 14, y - 28, 5, 5, ['#efe3c2', '#fff6dc', '#fff6dc', '#ffffff'], () => 0.5);
      t.r(x + 14, y - 32, 1, 5, '#33223a'); t.r(x + 14, y - 28, 4, 1, '#33223a');
      finestra(x + 13, y - 16, 3, 5);
      mattoni(t, x - 22, y - 40, 6, 23, '#d98f6a', '#a35d49', '#6e3c3a'); t.r(x - 23, y - 41, 8, 2, '#5a3038');
      return;
    }
    case 'linguaggi': { // biblioteca con cupola verde
      t.ombra(x + 2, y, 24, 4);
      t.r(x - 22, y - 2, 44, 3, '#cdbf9c'); t.r(x - 20, y - 4, 40, 2, '#e9dcba');
      t.r(x - 18, y - 20, 36, 16, '#8d7a68');
      for (let k = 0; k < 6; k++) { const a = x - 17 + k * 6; t.r(a, y - 20, 4, 16, '#f3e8ca'); t.r(a + 3, y - 20, 1, 16, '#bba985'); }
      t.r(x - 3, y - 14, 5, 10, '#3d2b38'); t.r(x - 2, y - 12, 3, 8, LUCE);
      t.r(x - 21, y - 23, 42, 3, '#f8efd6'); t.r(x - 21, y - 21, 42, 1, '#bba985');
      for (let k = 0; k < 9; k++) t.r(x - 18 + k * 2, y - 24 - k, 36 - k * 4, 1, k === 0 ? '#bba985' : '#e9dcba');
      t.palla(x, y - 33, 8, 7, ['#2b6b58', '#3b8a6c', '#55aa82', '#93d6a4'], caso); t.r(x - 8, y - 30, 17, 4, '#e9dcba'); t.r(x, y - 45, 1, 6, '#f4b63f'); t.r(x + 1, y - 45, 5, 3, '#e85d5d');
      return;
    }
    case 'algoritmi': { // piramide a gradoni: i passi di un algoritmo
      t.ombra(x + 3, y, 24, 4);
      for (let k = 0; k < 6; k++) { const w = 44 - k * 7, b = y - k * 6; t.r(x - w / 2, b - 5, w, 6, '#2f7f80'); t.r(x - w / 2, b - 6, w, 2, '#a6ead0'); t.r(x + w / 2 - 5, b - 4, 5, 5, '#1c5560'); t.r(x - w / 2, b - 4, 3, 5, '#4fb0a2'); }
      for (let k = 0; k < 30; k++) t.r(x - 3, y - k, 6, 1, k % 3 ? '#e6efc4' : '#8fb59a');
      t.r(x - 4, y - 41, 9, 6, '#1c5560'); t.r(x - 2, y - 40, 5, 5, LUCE); t.r(x - 5, y - 43, 11, 2, '#a6ead0');
      return;
    }
    case 'teoria': { // osservatorio
      t.ombra(x + 2, y, 19, 4);
      mattoni(t, x - 16, y - 16, 32, 17, '#f5f8ff', '#c6d1ec', '#8493c4');
      t.palla(x, y - 18, 17, 15, ['#4a58a0', '#5f70b8', '#8495d6', '#c5d2f7'], caso); t.r(x - 17, y - 17, 35, 3, '#f5f8ff'); t.r(x - 17, y - 14, 35, 1, '#7787ba');
      for (let k = 0; k < 14; k++) t.r(x + 2 + Math.floor(k * 0.55), y - 32 + k, 5, 1, '#22285a');
      for (let k = 0; k < 13; k++) { t.r(x + 3 + k, y - 25 - k, 4, 3, '#e8d9a0'); t.r(x + 3 + k, y - 23 - k, 4, 1, '#a8894e'); } t.r(x + 15, y - 40, 5, 5, '#f4b63f'); t.r(x + 17, y - 39, 2, 2, '#bfeaff');
      t.r(x - 3, y - 9, 6, 10, '#33305e'); finestra(x - 12, y - 10, 3, 4); finestra(x + 9, y - 10, 3, 4);
      return;
    }
    case 'sistema': { // castello
      t.ombra(x + 2, y, 25, 4);
      const torre = (a: number, w: number, h: number) => { mattoni(t, a, y - h, w, h + 1, '#cbb2dc', '#9579ae', '#624a80'); for (let i = 0; i < w + 2; i += 4) t.r(a - 1 + i, y - h - 4, 2, 4, '#b397cb'); t.r(a - 1, y - h - 1, w + 2, 2, '#dcc8ea'); };
      torre(x - 15, 30, 19); torre(x - 23, 11, 29); torre(x + 12, 11, 29);
      torre(x - 7, 14, 36);
      const tetto = (a: number, b: number, w: number) => { for (let k = 0; k < w; k++) t.r(a - k / 2, b - w + k, k + 1, 1, k % 4 === 3 ? '#2f3a78' : '#4a5cae'); };
      tetto(x - 17, y - 32, 14); tetto(x + 18, y - 32, 14); tetto(x, y - 39, 17);
      t.r(x, y - 61, 1, 6, '#f4e4c0'); t.r(x + 1, y - 61, 6, 3, '#f4b63f');
      t.r(x - 4, y - 10, 9, 11, '#2b1d40'); t.r(x - 3, y - 11, 7, 1, '#2b1d40'); t.r(x - 2, y - 7, 5, 8, '#8a5a3c');
      finestra(x - 19, y - 22); finestra(x + 16, y - 22); finestra(x - 1, y - 30, 3, 4);
      return;
    }
    case 'reti': { // faro
      t.ombra(x + 2, y, 14, 3);
      t.r(x - 11, y - 5, 22, 6, '#8d8a9c'); t.r(x - 11, y - 6, 22, 2, '#c9c6d0');
      for (let k = 0; k < 34; k++) { const w = 7 - Math.floor(k / 9); const c = Math.floor(k / 7) % 2 ? ['#ffffff', '#e8e2e6', '#b3aec2'] : ['#f0787a', '#d94f5c', '#9c3350']; for (let i = -w; i <= w; i++) t.p(x + i, y - 6 - k, c[i < -w + 3 ? 0 : i > w - 3 ? 2 : 1]); }
      t.r(x - 7, y - 42, 15, 2, '#3a3352'); t.r(x - 4, y - 49, 9, 7, '#fff0a8'); t.r(x - 5, y - 49, 1, 7, '#3a3352'); t.r(x + 5, y - 49, 1, 7, '#3a3352'); t.r(x, y - 49, 1, 7, '#d9a83e');
      for (let k = 0; k < 6; k++) t.r(x - 6 + k, y - 50 - k, 13 - k * 2, 1, k ? '#d94f5c' : '#9c3350');
      t.r(x - 2, y - 13, 5, 8, '#3a2440'); finestra(x - 1, y - 28, 2, 3);
      return;
    }
    case 'dati': { // silos: tre cilindri, come si disegna un database
      t.ombra(x + 2, y, 24, 4);
      const silo = (a: number, b: number, w: number, h: number) => {
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) t.p(a + i, b - j, j % 9 === 8 ? '#8f6426' : i < 3 ? '#fff2c2' : i > w - 4 ? '#b07c2e' : i > w / 2 ? '#dba942' : '#f0c862');
        t.palla(a + w / 2 - 0.5, b - h, w / 2, 3.5, ['#c08a34', '#e8c05c', '#fbe39a', '#fff6d2'], () => 0.5);
      };
      silo(x - 22, y - 3, 15, 27); silo(x + 6, y - 3, 15, 23); silo(x - 9, y, 17, 35);
      t.r(x - 3, y - 7, 5, 8, '#5a3a2a'); t.p(x + 2, y - 3, LUCE); finestra(x - 16, y - 13); finestra(x + 13, y - 11);
      return;
    }
    case 'sicurezza': { // fortezza con il portone
      t.ombra(x + 2, y, 25, 4);
      mattoni(t, x - 19, y - 20, 38, 21, '#d99a90', '#a65a60', '#6b3347');
      for (let i = 0; i < 38; i += 6) t.r(x - 19 + i, y - 24, 4, 4, '#c98480');
      for (const a of [x - 25, x + 14]) { mattoni(t, a, y - 29, 11, 30, '#e6aca0', '#b3666a', '#74394b'); for (let i = 0; i < 12; i += 5) t.r(a - 1 + i, y - 33, 3, 4, '#d99a90'); t.r(a - 1, y - 30, 13, 2, '#f0c0b0'); }
      t.r(x - 7, y - 14, 15, 15, '#2e1a30'); t.r(x - 5, y - 16, 11, 2, '#2e1a30');
      for (let i = -5; i <= 6; i += 3) t.r(x + i, y - 15, 1, 14, '#8f8a9c'); for (let j = 0; j < 4; j++) t.r(x - 6, y - 13 + j * 4, 13, 1, '#8f8a9c');
      t.r(x - 4, y - 31, 9, 8, '#f4b63f'); t.r(x - 2, y - 35, 5, 4, '#cfcbd8'); t.r(x - 1, y - 34, 3, 3, '#2e1a30'); t.r(x, y - 28, 1, 3, '#5a3a2a');
      finestra(x - 21, y - 20); finestra(x + 18, y - 20);
      return;
    }
    case 'ia': { // cristallo che pulsa
      t.ombra(x + 1, y, 18, 4);
      const cr = (a: number, b: number, w: number, h: number) => { for (let k = 0; k < h; k++) { const l = k < h * 0.3 ? (k / (h * 0.3)) * w : w - ((k - h * 0.3) / (h * 0.7)) * w * 0.4; for (let i = -Math.round(l); i <= l; i++) t.p(a + i, b - h + k, i < -l * 0.35 ? '#ffe3f4' : i < l * 0.25 ? '#f39ccb' : i < l * 0.7 ? '#c567ac' : '#87468f'); } };
      cr(x - 11, y, 5, 20); cr(x + 12, y + 1, 5, 24); cr(x, y + 2, 8, 42);
      t.r(x - 17, y, 34, 2, '#5d4a68'); t.r(x - 13, y - 1, 8, 2, '#8d7796'); t.r(x + 4, y - 1, 9, 2, '#8d7796');
      return;
    }
    case 'vetta': { // la montagna con la bandiera
      const h = 74, w = 62;
      t.ombra(x + 3, y, w - 4, 5);
      for (let k = 0; k < h; k++) {
        const l = (k / h) * w * (0.8 + rumore(k / 7, 1, 4) * 0.35), rr = (k / h) * w * (0.8 + rumore(k / 6, 9, 5) * 0.35);
        for (let i = -Math.round(l); i <= rr; i++) {
          const cresta = (rumore(k / 5, 3, 8) - 0.5) * 10 + k * 0.08;
          const n = rumore((i + 90) / 5, k / 4, 6);
          const neve = k < 24 + n * 16 - Math.abs(i) * 0.12;
          const lato = i < cresta;
          t.p(x + i, y - h + k, neve ? (lato ? '#ffffff' : '#b7c1e2') : lato ? (n > 0.58 ? '#a49cae' : '#8b839c') : n > 0.55 ? '#5f5878' : '#4b4565');
        }
      }
      t.r(x, y - h - 13, 1, 14, '#4a3030'); t.r(x + 1, y - h - 13, 9, 6, '#f4b63f'); t.r(x + 1, y - h - 9, 9, 2, '#c98a17'); t.r(x + 8, y - h - 11, 2, 2, '#ffe09a');
      return;
    }
  }
}

export function creaMondo(m: Mondo, L: number, H: number) {
  const TL = L + BORDO * 2, TH = H + BORDO * 2;
  const t = new Tela(TL, TH);
  const caso = casuale(20);
  const FALESIA = 10;

  // Distanza da ogni isola (negativa = terra), con la costa mossa dal rumore.
  const dist = new Float32Array(TL * TH).fill(99);
  const chi = new Int8Array(TL * TH).fill(-1);
  m.isole.forEach((s, k) => {
    const R = 36, hw = s.w / 2 - R, hh = s.h / 2 - R, q = 48;
    const ox = s.cx + BORDO, oy = s.cy + BORDO;
    for (let y = Math.max(0, Math.floor(oy - s.h / 2 - q)); y < Math.min(TH, oy + s.h / 2 + q); y++)
      for (let x = Math.max(0, Math.floor(ox - s.w / 2 - q)); x < Math.min(TL, ox + s.w / 2 + q); x++) {
        const dx = Math.max(Math.abs(x - ox) - hw, 0), dy = Math.max(Math.abs(y - oy) - hh, 0);
        let d = Math.hypot(dx, dy) - R;
        d += (rumore(x / 24, y / 20, 3 + k) - 0.55) * 17 + (rumore(x / 7, y / 6, 40 + k) - 0.5) * 5;
        const i = y * TL + x;
        if (d < dist[i]) { dist[i] = d; chi[i] = k; }
      }
  });
  const terra = (x: number, y: number) => y >= 0 && y < TH && x >= 0 && x < TL && dist[y * TL + x] < 0;

  // Mare e terra.
  for (let y = 0; y < TH; y++)
    for (let x = 0; x < TL; x++) {
      const i = y * TL + x;
      if (dist[i] < 0) {
        const b = BIOMI[m.isole[chi[i]].id];
        const n = rumore(x / 15, y / 11, 77) * 0.75 + rumore(x / 4, y / 3, 78) * 0.25 + ((x + y) % 2 ? 0.035 : -0.035);
        let c = b.terra[n < 0.4 ? 0 : n < 0.62 ? 1 : 2];
        if (!terra(x, y - 1) || !terra(x, y - 2)) c = b.orlo;
        else if (!terra(x - 1, y) || !terra(x + 1, y)) c = b.orlo;
        else if (!terra(x, y + 1)) c = b.orlo;
        t.p(x, y, c);
        continue;
      }
      let su = 0;
      for (let k = 1; k <= FALESIA; k++) if (terra(x, y - k)) { su = k; break; }
      if (su) {
        const b = BIOMI[m.isole[chi[(y - su) * TL + x]].id];
        const v = rumore(x / 3, y / 7, 55);
        const frangia = su <= 1 + Math.floor(rumore(x / 2, 1, 91) * 3.4);
        t.p(x, y, frangia ? b.terra[0] : su > FALESIA - 2 ? b.roccia[2] : v > 0.62 ? b.roccia[1] : v < 0.3 ? b.roccia[2] : b.roccia[0]);
        continue;
      }
      const sopra = y >= FALESIA ? dist[(y - FALESIA) * TL + x] : 99;
      const d = Math.min(dist[i], sopra) + (rumore(x / 9, y / 5, 60) - 0.5) * 5 + ((x + y) % 2 ? 0.8 : -0.8);
      const fondo = rumore(x / 60, y / 26, 61) + ((x + y * 3) % 4) * 0.015;
      t.p(x, y, d < 2.4 ? MARE[6] : d < 7 ? MARE[5] : d < 13 ? MARE[4] : d < 21 ? MARE[3] : fondo > 0.66 ? MARE[2] : fondo > 0.38 ? MARE[1] : MARE[0]);
    }

  // Ondine disegnate sul mare aperto.
  for (let k = 0; k < 620; k++) {
    const x = Math.floor(caso() * TL), y = Math.floor(caso() * TH);
    let libero = true;
    for (let i = -1; i < 7; i++) if ((dist[y * TL + Math.min(TL - 1, Math.max(0, x + i))] ?? 0) < 24) libero = false;
    if (libero) { const w = 2 + Math.floor(caso() * 4); t.r(x, y, w, 1, '#3a5790'); if (w > 3) t.r(x + 1, y - 1, w - 2, 1, '#2b4379'); }
  }

  // Sentieri tra argomenti che si seguono.
  const per = new Map(m.punti.map((p) => [p.chiave, p]));
  const isola = new Map(m.isole.map((s) => [s.id, s]));
  const via = new Uint8Array(TL * TH);
  const passi = (disegna: (x: number, y: number, b: Bioma, q: number) => void) => {
    for (const [da, a] of m.sentieri) {
      const p = per.get(da)!, q = per.get(a)!, b = BIOMI[p.ramo];
      const n = Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) * 1.5);
      for (let k = 0; k <= n; k++) { const [x, y] = curva(p, q, k / n); disegna(x + BORDO, y + BORDO, b, k); }
    }
  };
  passi((x, y, b) => { for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j < 11) { const a = Math.round(x) + i, c = Math.round(y) + j; if (terra(a, c)) { t.p(a, c, b.viaScura); via[c * TL + a] = 1; } } });
  passi((x, y, b) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (i * i + j * j < 5) { const a = Math.round(x) + i, c = Math.round(y) + j; if (terra(a, c)) t.p(a, c, b.via); } });
  // Uno spiazzo sotto ogni argomento.
  for (const p of m.punti) {
    const b = BIOMI[p.ramo];
    for (let j = -8; j <= 8; j++) for (let i = -13; i <= 13; i++) { const d = (i / 13) ** 2 + (j / 8) ** 2; const a = p.x + i + BORDO, c = p.y + j + 5 + BORDO; if (d < 1 && terra(a, c)) t.p(a, c, d > 0.72 ? b.viaScura : b.via); }
  }

  // Piante e monumento, dal fondo verso chi guarda.
  const cose: { y: number; fai: () => void }[] = [];
  for (const s of m.isole) {
    const mc = casuale(s.cx * 7 + s.cy);
    const b = BIOMI[s.id];
    const luoghi = m.punti.filter((p) => p.ramo === s.id);
    const messe: [number, number][] = [];
    const [ex, ey] = s.eroe;
    const monte = s.id === 'vetta';
    for (let k = 0; k < 900; k++) {
      const x = Math.round(s.cx + (mc() - 0.5) * (s.w + 20)), y = Math.round(s.cy + (mc() - 0.5) * (s.h + 20));
      const i = (y + BORDO) * TL + x + BORDO;
      // La chioma non deve coprire un sentiero che passa dietro.
      if ([-15, -11, -7, -3].some((dy) => via[i + dy * TL] || via[i + dy * TL - 5] || via[i + dy * TL + 5])) continue;
      if (!(dist[i] < -5) || via[i] || m.isole[chi[i]] !== s) continue;
      if (luoghi.some((p) => Math.abs(p.x - x) < 17 && y - p.y > -12 && y - p.y < 27)) continue;
      if (Math.abs(ex - x) < (monte ? 60 : 30) && y - ey > (monte ? -80 : -14) && y - ey < 9) continue;
      if (messe.some(([a, c]) => Math.hypot(a - x, (c - y) * 1.5) < (b.fitto ?? 11))) continue;
      messe.push([x, y]);
      const tipo = b.piante[Math.floor(mc() * b.piante.length)];
      cose.push({ y, fai: () => pianta(t, tipo, x + BORDO, y + BORDO, mc) });
    }
    cose.push({ y: ey, fai: () => monumento(t, s.id, ex + BORDO, ey + BORDO, mc) });
  }
  cose.sort((a, b) => a.y - b.y).forEach((c) => c.fai());

  // Mare aperto: né terra né scogliera, e nemmeno dietro a un monumento che sporge dalla costa.
  const mare = (x: number, y: number) => {
    if (m.isole.some((s) => { const monte = s.id === 'vetta'; return Math.abs(x - s.eroe[0]) < (monte ? 66 : 34) && y < s.eroe[1] + 6 && y > s.eroe[1] - (monte ? 90 : 64); })) return false;
    const i = Math.round(y + BORDO) * TL + Math.round(x + BORDO);
    const su = i - FALESIA * TL;
    return i >= 0 && i < dist.length && dist[i] > 4 && (su < 0 || dist[su] > 4);
  };
  return { mare, fondo: t.canvas(), rotte: m.rotte.map((r) => ({ ...r, p: isola.get(r.da)!, q: isola.get(r.a)! })), isola, per };
}

/** Un punto della curva che unisce due luoghi (t da 0 a 1). */
export function curva(p: { x: number; y: number }, q: { x: number; y: number }, t: number, arco = 0.09): [number, number] {
  const mx = (p.x + q.x) / 2 - (q.y - p.y) * arco, my = (p.y + q.y) / 2 + 5 + (q.x - p.x) * arco;
  const u = 1 - t;
  return [u * u * p.x + 2 * u * t * mx + t * t * q.x, u * u * (p.y + 5) + 2 * u * t * my + t * t * (q.y + 5)];
}

export type Scena = ReturnType<typeof creaMondo>;

/** Tutto quello che si muove. ctx è già in unità del mondo; t è il tempo in secondi. */
export function creaVita(m: Mondo, s: Scena, L: number, H: number) {
  const caso = casuale(99);
  const luccichii: { x: number; y: number; f: number }[] = [];
  while (luccichii.length < 190) {
    const x = Math.floor(caso() * (L + 80)) - 40, y = Math.floor(caso() * (H + 80)) - 40;
    if (s.mare(x, y)) luccichii.push({ x, y, f: caso() * 6 });
  }
  const rotte = s.rotte.map((r) => {
    const punti: [number, number][] = [];
    const n = Math.ceil(Math.hypot(r.q.cx - r.p.cx, r.q.cy - r.p.cy));
    for (let k = 0; k <= n; k++) {
      const [x, y] = curva({ x: r.p.cx, y: r.p.cy }, { x: r.q.cx, y: r.q.cy }, k / n, 0.06);
      if (s.mare(x, y)) punti.push([Math.round(x), Math.round(y)]);
    }
    return { punti, f: caso() * 200, v: 5 + caso() * 4 };
  }).filter((r) => r.punti.length > 12);
  const gabbiani = Array.from({ length: 7 }, () => ({ x: caso() * L, y: caso() * H, v: 9 + caso() * 7, f: caso() * 9 }));
  const nuvole = Array.from({ length: 6 }, (_, i) => ({ x: caso() * L, y: (i + 0.3) * (H / 6), w: 46 + caso() * 40, v: 2 + caso() * 2 }));
  const fatti = m.punti.filter((p) => p.fatto);
  const eroe = (id: string) => s.isola.get(id)?.eroe;

  return (c: CanvasRenderingContext2D, t: number) => {
    const r = (x: number, y: number, w: number, h: number, col: string) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
    for (const g of luccichii) {
      const q = (t * 0.8 + g.f) % 6;
      if (q < 0.5) r(g.x - 1, g.y, 3, 1, '#8fb6d8');
      else if (q < 0.8) r(g.x, g.y, 1, 1, '#e8f4ff');
    }
    for (const w of rotte) {
      w.punti.forEach(([x, y], i) => { if (i % 7 < 2) r(x, y, 1, 1, '#c8d6ee'); });
      // La barca va e viene lungo la rotta.
      const giro = (t * w.v + w.f) % (w.punti.length * 2);
      const avanti = giro < w.punti.length;
      const i = Math.max(0, Math.min(w.punti.length - 1, Math.floor(avanti ? giro : w.punti.length * 2 - giro)));
      const [x, y0] = w.punti[i];
      const [xp] = w.punti[Math.max(0, i - 4)];
      const y = y0 + (Math.sin(t * 2 + w.f) > 0 ? 0 : 1);
      const verso = (x >= xp ? 1 : -1) * (avanti ? 1 : -1);
      r(x - 5, y + 1, 11, 1, '#5d86b5');
      r(x - 4, y - 1, 9, 2, '#7a3f36'); r(x - 5, y - 2, 11, 1, '#c97a4e'); r(x, y - 11, 1, 9, '#4a2f35');
      for (let k = 0; k < 7; k++) r(verso > 0 ? x + 1 : x - Math.ceil(k * 0.8) - 1, y - 10 + k, Math.ceil(k * 0.8) + 1, 1, k === 5 ? '#e9696a' : '#fff4dc');
    }
    const mac = eroe('macchina');
    if (mac) for (let k = 0; k < 6; k++) {
      const q = (t * 0.35 + k / 6) % 1, d = 2 + Math.floor(q * 5);
      c.globalAlpha = 0.75 * (1 - q); r(mac[0] - 20 + q * 13 + Math.sin(q * 6 + k) * 2, mac[1] - 44 - q * 26, d, d, '#f1e8f2');
    }
    c.globalAlpha = 1;
    const faro = eroe('reti');
    if (faro) {
      const a = Math.sin(t * 0.7), y = faro[1] - 46;
      c.fillStyle = `rgba(255,240,168,${0.16 + Math.abs(a) * 0.16})`;
      for (let k = 4; k < 74; k += 2) { const h = 2 + Math.floor(k / 7); c.fillRect(faro[0] + (a > 0 ? k : -k - 2), y - Math.floor(h / 2) + Math.round(k * 0.08), 2, h); }
      if (Math.abs(a) > 0.8) r(faro[0] - 3, y - 2, 7, 5, '#ffffff');
    }
    const ia = eroe('ia');
    if (ia) {
      c.globalAlpha = 0.1 + 0.09 * Math.sin(t * 1.8);
      for (const q of [26, 18]) for (let y = -q; y <= q; y += 2) { const w = Math.floor(Math.sqrt(q * q - y * y)); r(ia[0] - w, ia[1] - 20 + y, w * 2, 2, '#ffc4ec'); }
      c.globalAlpha = 1;
      for (let k = 0; k < 5; k++) { const q = (t * 0.25 + k / 5) % 1; r(ia[0] - 14 + ((k * 13) % 29) + Math.sin(t + k) * 2, ia[1] - q * 48, 1, q < 0.8 ? 2 : 1, '#ffe3f4'); }
    }
    // Un argomento studiato ha la lanterna accesa.
    for (const p of fatti) {
      c.globalAlpha = 0.2 + (Math.sin(t * 5 + p.x) > 0.6 ? 0.05 : 0);
      for (const q of [20, 13]) for (let y = -q; y <= q; y += 2) { const w = Math.floor(Math.sqrt(q * q - y * y)); r(p.x - w, p.y + y, w * 2, 2, '#ffd978'); }
    }
    c.globalAlpha = 0.09;
    for (const n of nuvole) {
      const x = ((n.x + t * n.v) % (L + 200)) - 100;
      r(x, n.y, n.w, 9, '#10153a'); r(x + 9, n.y - 6, n.w * 0.55, 6, '#10153a'); r(x - 12, n.y + 4, n.w + 28, 6, '#10153a');
    }
    c.globalAlpha = 1;
    for (const g of gabbiani) {
      const x = ((g.x + t * g.v) % (L + 60)) - 30, y = g.y + Math.sin(t * 0.6 + g.f) * 9;
      const su = Math.sin(t * 7 + g.f) > 0;
      r(x, y, 2, 1, '#ffffff'); r(x - 2, y - (su ? 1 : 0), 2, 1, '#eef2ff'); r(x + 2, y - (su ? 1 : 0), 2, 1, '#eef2ff');
      if (su) { r(x - 3, y - 2, 1, 1, '#eef2ff'); r(x + 4, y - 2, 1, 1, '#eef2ff'); }
    }
  };
}
