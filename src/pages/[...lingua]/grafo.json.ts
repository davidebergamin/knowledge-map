import type { APIContext } from 'astro';
import { datiGrafo } from '../../lib/grafo';
import { inOgniLingua, type Lingua } from '../../lib/lingua';

export const getStaticPaths = () => inOgniLingua(() => [{}]);
export const GET = ({ props }: APIContext) => Response.json(datiGrafo((props as { lingua: Lingua }).lingua));
