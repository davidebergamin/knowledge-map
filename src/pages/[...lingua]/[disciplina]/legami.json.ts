import type { APIContext } from 'astro';
import { datiLegami } from '../../../lib/grafo';
import { id, inOgniLingua, type Lingua } from '../../../lib/lingua';
import { DISCIPLINE } from '../../../lib/mappa';

export const getStaticPaths = () => inOgniLingua((lingua) => DISCIPLINE.map(({ disciplina }, i) => ({ params: { disciplina: id(disciplina, lingua) }, props: { i } })));
export const GET = ({ props }: APIContext) => { const { i, lingua } = props as { i: number; lingua: Lingua }; return Response.json(datiLegami(i, lingua)); };
