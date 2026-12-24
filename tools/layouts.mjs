// Finds where every name of the whole maps goes before publishing: searching takes seconds, rebuilding a few milliseconds (see `Trovati` in src/app/calcola.ts).
// The build calls it, and it writes next to every albero.json. What has not changed stays in node_modules/.cache/pose.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { impronta as didati } from '../src/lib/impronta.ts';

const io = fileURLToPath(import.meta.url), radice = join(dirname(io), '..'), riserva = join(radice, 'node_modules/.cache/pose');

if (!isMainThread) {
  const { GlobalFonts, createCanvas } = await import('@napi-rs/canvas'), font = join(radice, 'node_modules/@fontsource-variable/gabarito/files');
  GlobalFonts.registerFromPath(join(font, 'gabarito-latin-wght-normal.woff2'), 'Gabarito A');
  GlobalFonts.registerFromPath(join(font, 'gabarito-latin-ext-wght-normal.woff2'), 'Gabarito B');
  globalThis.OffscreenCanvas = class {
    getContext() {
      const g = createCanvas(1, 1).getContext('2d');
      return { set font(f) { g.font = f.replace("'Gabarito Variable'", "'Gabarito A', 'Gabarito B'"); }, measureText: (s) => g.measureText(s) };
    }
  };
  const { trova } = await import(workerData);
  parentPort.on('message', ({ i, ...x }) => parentPort.postMessage({ i, r: trova(x) }));
}

/** What a drawing depends on: names, their order and what each topic requires. A new address must not search again. */
const essence = (D) => JSON.stringify(D.r
  ? [D.n, !!D.ic, D.tappe, D.r.map(([n, , topics]) => [n, topics.map((a) => [a.n, a.s, a.pr?.map((p) => (Array.isArray(p) ? p.slice(0, 2) : p)), a.c.map(([b, l]) => [b, l.map((v) => (Array.isArray(v) ? v[0] : v))])])])]
  : D.a.map(([n, , , ic, subjects]) => [n, !!ic, subjects.map(([d, , dic, branches]) => [d, !!dic, branches.map(([b, , l]) => [b, l.map((v) => v[0])])])]));

/** `dist`: the folder of the site just built. */
export async function pose(dist) {
  const { build } = await import('esbuild');
  mkdirSync(riserva, { recursive: true });
  const { outputFiles: [{ text: codice }] } = await build({ absWorkingDir: radice, bundle: true, minify: true, write: false, format: 'esm', platform: 'node', stdin: { resolveDir: radice, loader: 'ts', contents: `
    import { calcola, SCHERMI } from './src/app/calcola';
    import { daDisciplina, daInizio, tingi } from './src/app/nodi';
    import { piccolo } from './src/app/misure';
    import { TAPPE } from './src/lib/lingua';
    export { SCHERMI, piccolo };
    export function trova({ dati, inglese, schermo: [W, H], strada }) {
      const D = JSON.parse(dati), R = D.r ? daDisciplina(D).R : daInizio(D, ''), segna = { s: {} };
      tingi(R);
      calcola(R, strada ? { W, H, livelli: D.tappe.map((s) => (inglese ? TAPPE[s] : s)) } : { W, H, fino: D.r ? 9 : 3 }, undefined, segna);
      return JSON.stringify(segna, (_, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v));
    }` } });
  const impronta = (s) => createHash('sha256').update(s).digest('hex').slice(0, 24), file = join(riserva, `codice-${impronta(codice)}.mjs`);
  writeFileSync(file, codice);
  globalThis.OffscreenCanvas ??= class { getContext() { return {}; } };
  const { SCHERMI, piccolo } = await import(pathToFileURL(file));

  const lavori = [], uscite = [];
  for (const lingua of ['', 'en']) for (const d of ['', ...readdirSync(join(dist, lingua))]) {
    const dove = join(dist, lingua, d), albero = join(dove, 'albero.json');
    if (d === 'en' || !existsSync(albero)) continue;
    const dati = readFileSync(albero, 'utf8'), D = JSON.parse(dati), percorso = !!D.tappe, nocciolo = essence(D);
    for (const strada of percorso ? [false, true] : [false]) for (const tel of [true, false]) {
      const suoi = SCHERMI.filter((s) => piccolo(...s) === tel).map((schermo) => {
        const l = { dati, inglese: !!lingua, schermo, strada, nome: `${strada ? 's' : 'm'} ${schermo.join('x')}` };
        l.file = join(riserva, `${impronta(codice + nocciolo + l.inglese + l.nome)}.json`);
        if (existsSync(l.file)) l.r = readFileSync(l.file, 'utf8'); else lavori.push(l);
        return l;
      });
      uscite.push([join(dove, `${strada ? 'strada' : 'pose'}-${tel ? 't' : 'c'}.json`), suoi, didati(dati)]);
    }
  }
  const t0 = Date.now();
  let prossimo = 0, fatti = 0;
  if (lavori.length) console.log(`[layouts] ${lavori.length} drawings to find`);
  await Promise.all(Array.from({ length: Math.min(lavori.length, Math.max(1, availableParallelism() - 2)) }, () => new Promise((ok, no) => {
    const w = new Worker(io, { workerData: pathToFileURL(file).href });
    const avanti = () => { const i = prossimo++, l = lavori[i]; if (!l) return w.terminate().then(ok); w.postMessage({ i, dati: l.dati, inglese: l.inglese, schermo: l.schermo, strada: l.strada }); };
    w.on('error', no);
    w.on('message', ({ i, r }) => { writeFileSync(lavori[i].file, (lavori[i].r = r)); if (++fatti % 200 === 0) console.log(`[layouts] ${fatti}/${lavori.length}, ${Math.round((Date.now() - t0) / 1000)} s`); avanti(); });
    avanti();
  })));
  for (const [f, suoi, di] of uscite) writeFileSync(f, `{"di":${di},${suoi.map((l) => `${JSON.stringify(l.nome)}:${l.r}`).join(',')}}`);
  console.log(`[layouts] ${uscite.length} files, ${lavori.length} new drawings in ${Math.round((Date.now() - t0) / 1000)} s`);
}

if (isMainThread && process.argv[1] === io) await pose(process.argv[2] ?? join(radice, 'dist'));
