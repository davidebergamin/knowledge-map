import type { APIContext } from 'astro';
import { vociGrafo } from '../../lib/grafo';
import { inOgniLingua, type Lingua } from '../../lib/lingua';

export const getStaticPaths = () => inOgniLingua(() => [{}]);
export const GET = ({ props }: APIContext) => Response.json(vociGrafo((props as { lingua: Lingua }).lingua));
