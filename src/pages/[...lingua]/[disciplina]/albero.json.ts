import type { APIContext } from 'astro';
import { datiDisciplina } from '../../../lib/dati';
import { id, inOgniLingua, type Lingua } from '../../../lib/lingua';
import { DISCIPLINE, type Disciplina } from '../../../lib/mappa';

export const getStaticPaths = () => inOgniLingua((l) => DISCIPLINE.map(({ disciplina }) => ({ params: { disciplina: id(disciplina, l) }, props: { disciplina } })));
export const GET = ({ props }: APIContext) => {
  const { disciplina, lingua } = props as { disciplina: Disciplina; lingua: Lingua };
  return Response.json(datiDisciplina(disciplina, lingua));
};
