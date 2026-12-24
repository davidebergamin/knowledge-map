import type { APIContext } from 'astro';
import { datiInizio } from '../../lib/dati';
import { inOgniLingua, type Lingua } from '../../lib/lingua';

export const getStaticPaths = () => inOgniLingua(() => [{}]);
export const GET = ({ props }: APIContext) => Response.json(datiInizio((props as { lingua: Lingua }).lingua));
