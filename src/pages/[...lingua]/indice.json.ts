import type { APIContext } from 'astro';
import { inOgniLingua, nome, via, type Lingua } from '../../lib/lingua';
import { DISCIPLINE, PERSONE } from '../../lib/mappa';

export const getStaticPaths = () => inOgniLingua([{}]);

// Indice della ricerca, a gruppi per pesare poco: [dove si trova, inizio dell'indirizzo, peso, nome, fine dell'indirizzo, nome, fine…].
// A parità di nome vince la voce più grande, cioè quella col peso minore.
export const GET = ({ props }: APIContext) => {
  const { lingua } = props as { lingua: Lingua };
  const n = (v: { nome: string; en: string }) => nome(v, lingua), h = (x: string) => via(lingua, x);
  return Response.json([
    ...DISCIPLINE.flatMap(({ area, disciplina: d }) => [
      [n(area), h('/'), 0, n(d), `${d.id}/`],
      [n(d), h(`/${d.id}/#`), 2, ...d.rami.flatMap((r) => [n(r), r.id])],
      ...d.rami.flatMap((r) => [
        [`${n(d)}, ${n(r)}`, h(`/${d.id}/`), 1, ...r.voci.flatMap((a) => [n(a), a.rami.length ? `${a.id}/` : `#${a.id}`])],
        ...r.voci.filter((a) => a.rami.length).map((a) => [`${n(d)}, ${n(a)}`, h(`/${d.id}/${a.id}/#`), 3, ...a.rami.flatMap((s) => s.voci.flatMap((c) => [n(c), c.id]))]),
      ]),
    ]),
    ...PERSONE.map((p) => [(lingua === 'it' ? [p.vita, p.chi] : [p.vitaEn, p.chiEn]).filter(Boolean).join(', '), h('/persone/'), 1, n(p), `${p.id}/`]),
  ]);
};
