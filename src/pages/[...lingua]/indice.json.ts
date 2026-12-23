import type { APIContext } from 'astro';
import { inOgniLingua, nome, via, type Lingua } from '../../lib/lingua';
import { DISCIPLINE, PERSONE } from '../../lib/mappa';

export const getStaticPaths = () => inOgniLingua([{}]);

// Indice della ricerca: [nome, dove si trova, indirizzo, peso]. A parità di nome vince la voce più grande.
export const GET = ({ props }: APIContext) => {
  const { lingua } = props as { lingua: Lingua };
  const n = (v: { nome: string; en: string }) => nome(v, lingua), h = (x: string) => via(lingua, x);
  return Response.json([
    ...DISCIPLINE.flatMap(({ area, disciplina: d }) => [
      [n(d), n(area), h(`/${d.id}/`), 0],
      ...d.rami.flatMap((r) => [
        [n(r), n(d), h(`/${d.id}/#${r.id}`), 2],
        ...r.voci.flatMap((a) => [
          [n(a), `${n(d)}, ${n(r)}`, h(a.rami.length ? `/${d.id}/${a.id}/` : `/${d.id}/#${a.id}`), 1],
          ...a.rami.flatMap((s) => s.voci.map((c) => [n(c), `${n(d)}, ${n(a)}`, h(`/${d.id}/${a.id}/#${c.id}`), 3])),
        ]),
      ]),
    ]),
    ...PERSONE.map((p) => [n(p), (lingua === 'it' ? [p.vita, p.chi] : [p.vitaEn, p.chiEn]).filter(Boolean).join(', '), h(`/persone/${p.id}/`), 1]),
  ]);
};
