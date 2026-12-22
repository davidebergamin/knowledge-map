import { DISCIPLINE } from '../lib/mappa';

// Indice della ricerca: [nome, dove si trova, indirizzo, peso]. A parità di nome vince la voce più grande.
export const GET = () =>
  Response.json(DISCIPLINE.flatMap(({ area, disciplina: d }) => [
    [d.nome, area.nome, `/${d.id}/`, 0],
    ...d.rami.flatMap((r) => [
      [r.nome, d.nome, `/${d.id}/#${r.id}`, 2],
      ...r.argomenti.map((a) => [a.nome, `${d.nome}, ${r.nome}`, `/${d.id}/#${a.id}`, 1]),
    ]),
  ]));
