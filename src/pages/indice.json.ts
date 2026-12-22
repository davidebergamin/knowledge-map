import { DISCIPLINE, PERSONE } from '../lib/mappa';

// Indice della ricerca: [nome, dove si trova, indirizzo, peso]. A parità di nome vince la voce più grande.
export const GET = () =>
  Response.json([
    ...DISCIPLINE.flatMap(({ area, disciplina: d }) => [
      [d.nome, area.nome, `/${d.id}/`, 0],
      ...d.rami.flatMap((r) => [
        [r.nome, d.nome, `/${d.id}/#${r.id}`, 2],
        ...r.voci.flatMap((a) => [
          [a.nome, `${d.nome}, ${r.nome}`, a.rami.length ? `/${d.id}/${a.id}/` : `/${d.id}/#${a.id}`, 1],
          ...a.rami.flatMap((s) => s.voci.map((c) => [c.nome, `${d.nome}, ${a.nome}`, `/${d.id}/${a.id}/#${c.id}`, 3])),
        ]),
      ]),
    ]),
    ...PERSONE.map((p) => [p.nome, [p.vita, p.chi].filter(Boolean).join(', '), `/persone/${p.id}/`, 1]),
  ]);
