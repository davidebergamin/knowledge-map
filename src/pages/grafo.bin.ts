import { forma } from '../lib/grafo';
import { posti } from '../../tools/graph.mjs';

/** Dove sta ogni punto del grafo, in 2D e in 3D: uguale nelle due lingue. */
export const GET = async () => new Response(await posti(forma));
