import { id } from '../lib/lingua';
import { DISCIPLINE } from '../lib/mappa';

// Le pagine inglesi fino al 24 dicembre 2026 avevano gli indirizzi italiani: materia → [indirizzo nuovo, { argomento: indirizzo nuovo }]. Lo legge src/worker.js.
export const GET = () => Response.json(Object.fromEntries(DISCIPLINE.map(({ disciplina: d }) => [d.id, [id(d, 'en'), Object.fromEntries(d.rami.flatMap((r) => r.voci).filter((a) => a.rami.length).map((a) => [a.id, id(a, 'en')]))]])));
