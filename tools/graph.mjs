// Finds where every point of the graph goes, in 2D and in 3D: areas, subjects, topics, and the concepts shared by several topics, which push and pull each other.
// The concepts of a single topic are not here: they open around it like a flower, and the page works that out (src/app/fiori.ts).
// The site asks for it once per build. It takes a minute or two; the result stays in node_modules/.cache/pose until the map changes.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const root = process.cwd(), cache = join(root, 'node_modules/.cache/pose'), me = join(root, 'tools/graph.mjs');

async function layout({ aree, materie, argomenti, petali, condivisi, coppie }, dim) {
  const { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, forceZ } = await import('d3-force-3d');
  const { largo } = await import('../src/app/fiori.ts');
  const wide = petali.map((n) => largo(n, dim)), nodes = [], solid = [];
  const add = (r, charge, near, spread) => {
    const k = nodes.length, z = dim === 3 ? 1 - 2 * ((k * 0.618034) % 1) : 0, s = Math.sqrt(1 - z * z), a = k * Math.PI * (3 - Math.sqrt(5));
    nodes.push({ r, charge, x: near.x + Math.cos(a) * s * spread, y: near.y + Math.sin(a) * s * spread, z: near.z + z * spread });
    return nodes.at(-1);
  };
  const O = { x: 0, y: 0, z: 0 }, A = Array.from({ length: aree }, () => add(70, -9000, O, 1500));
  const M = materie.map((a) => add(40, -3600, A[a], 500)), T = argomenti.map((m, i) => add(wide[i], -30 * wide[i], M[m], 260));
  solid.push(...nodes);
  const links = [], link = (source, target, distance, strength) => links.push({ source, target, distance, strength });
  materie.forEach((a, i) => link(A[a], M[i], 260, 0.35));
  argomenti.forEach((m, i) => link(M[m], T[i], 90 + wide[i], 0.5));
  for (const [a, b] of coppie) link(T[a], T[b], wide[a] + wide[b] + 30, argomenti[a] === argomenti[b] ? 0.05 : 0.01);
  // A shared concept pulls its topics together; pairs already counted once are enough.
  for (const c of condivisi) for (let i = 1; i < c.length; i++) link(T[c[i - 1]], T[c[i]], wide[c[i]] + wide[c[i - 1]] + 30, argomenti[c[i]] === argomenti[c[i - 1]] ? 0.03 : 0.006);
  const S = forceSimulation(solid, dim).stop().alphaDecay(0.012).velocityDecay(0.45)
    .force('link', forceLink(links).distance((l) => l.distance).strength((l) => l.strength))
    .force('charge', forceManyBody().strength((n) => n.charge).theta(0.95))
    .force('collide', forceCollide((n) => n.r + 4).strength(0.8))
    .force('x', forceX().strength(0.03)).force('y', forceY().strength(dim === 2 ? 0.045 : 0.03));
  if (dim === 3) S.force('z', forceZ().strength(0.03));
  S.tick(380);
  // Then the shared concepts find room between their topics, which stay where they are.
  for (const n of solid) { n.fx = n.x; n.fy = n.y; n.fz = n.z; }
  const small = condivisi.map((c) => {
    const q = { x: 0, y: 0, z: 0 };
    for (const t of c) for (const e of 'xyz') q[e] += (T[t][e] ?? 0) / c.length;
    const n = add(5.2, 0, q, 6); n.home = { ...q }; return n;
  });
  const F = forceSimulation(nodes, dim).stop().alphaDecay(0.03).velocityDecay(0.4).force('collide', forceCollide((n) => n.r + 0.6).strength(0.9).iterations(2))
    .force('x', forceX((n) => n.home?.x ?? n.x).strength((n) => (n.home ? 0.05 : 0))).force('y', forceY((n) => n.home?.y ?? n.y).strength((n) => (n.home ? 0.05 : 0)));
  if (dim === 3) F.force('z', forceZ((n) => n.home?.z ?? n.z).strength((n) => (n.home ? 0.05 : 0)));
  F.tick(small.length ? 110 : 0);
  return Float32Array.from(nodes.flatMap((n) => (dim === 3 ? [n.x, n.y, n.z] : [n.x, n.y])));
}
if (!isMainThread && workerData?.shape) parentPort.postMessage(await layout(workerData.shape, workerData.dim));

/** Two scales (Float32), then x y of every point, then x y z of every point (Int16). */
export async function posti(shape) {
  const how = ['tools/graph.mjs', 'src/app/fiori.ts'].map((f) => readFileSync(join(root, f), 'utf8')).join('');
  const file = join(cache, `graph-${createHash('sha256').update(how + JSON.stringify(shape)).digest('hex').slice(0, 24)}.bin`);
  if (existsSync(file)) return readFileSync(file);
  const t0 = Date.now(), all = await Promise.all([2, 3].map((dim) => new Promise((ok, no) => { const w = new Worker(me, { workerData: { shape, dim } }); w.once('message', ok); w.once('error', no); })));
  const out = new ArrayBuffer(8 + 2 * (all[0].length + all[1].length)), scales = new Float32Array(out, 0, 2), numbers = new Int16Array(out, 8);
  let k = 0;
  all.forEach((P, i) => { const s = (scales[i] = P.reduce((m, v) => Math.max(m, Math.abs(v)), 0) / 32000); for (const v of P) numbers[k++] = Math.round(v / s); });
  mkdirSync(cache, { recursive: true }); writeFileSync(file, new Uint8Array(out));
  console.log(`[graph] ${all[0].length / 2} points placed in ${Math.round((Date.now() - t0) / 1000)} s`);
  return Buffer.from(out);
}
