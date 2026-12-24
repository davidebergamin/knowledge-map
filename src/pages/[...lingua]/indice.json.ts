import type { APIContext } from 'astro';
import { id, idRamo, inOgniLingua, nome, via, type Lingua } from '../../lib/lingua';
import { DISCIPLINE } from '../../lib/mappa';

export const getStaticPaths = () => inOgniLingua(() => [{}]);

// Indice della ricerca, a gruppi per pesare poco: [dove si trova, inizio dell'indirizzo, peso, nome, fine dell'indirizzo, nome, fine…].
// La fine dell'indirizzo è vuota per i concetti: si ricava dal nome.
// A parità di nome vince la voce più grande, cioè quella col peso minore.
export const GET = ({ props }: APIContext) => {
  const { lingua } = props as { lingua: Lingua };
  const n = (v: { nome: string; en: string }) => nome(v, lingua), h = (x: string) => via(lingua, x);
  const i = (v: { nome: string; en: string }) => id(v, lingua);
  return Response.json([
    ...DISCIPLINE.flatMap(({ area, disciplina: d }) => [
      [n(area), h('/'), 0, n(d), `${i(d)}/`],
      [n(d), h(`/${i(d)}/#`), 2, ...d.rami.flatMap((r) => [n(r), idRamo(r, lingua)])],
      ...d.rami.flatMap((r) => [
        [`${n(d)}, ${n(r)}`, h(`/${i(d)}/`), 1, ...r.voci.flatMap((a) => [n(a), a.rami.length ? `${i(a)}/` : `#${i(a)}`])],
        ...r.voci.filter((a) => a.rami.length).map((a) => [`${n(d)}, ${n(a)}`, h(`/${i(d)}/${i(a)}/#`), 3, ...a.rami.flatMap((s) => s.voci.flatMap((c) => [n(c), '']))]),
      ]),
    ]),
  ]);
};
