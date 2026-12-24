// Il percorso di una disciplina: quali argomenti servono prima di altri, scritto in `map/paths/<subject>.md`.
// `# Subject`, `## Level` (sempre Basic, Intermediate, Advanced), `Topic: requirement, Other subject/Topic`.
// Si scrivono solo i prerequisiti diretti. Il disegno lo fa src/app/strada.ts.
import { TAPPE } from './lingua';
import { DISCIPLINE, LUOGHI, type Luogo } from './mappa';
import { split } from './names.mjs';

const testi = import.meta.glob<string>('../../map/paths/*.md', { query: '?raw', import: 'default', eager: true });
const errori: string[] = [];

export interface Nodo { nome: string; luogo: Luogo; tappa: number; prima: Nodo[]; altra?: string }
export interface Percorso { disciplina: string; tappe: string[]; nodi: Nodo[] }

export const PERCORSI = new Map<string, Percorso>();
for (const [file, testo] of Object.entries(testi)) {
  const corto = file.split('map/')[1];
  let titolo = '';
  const tappe: string[] = [];
  const righe: { nome: string; tappa: number; prima: string[]; dove: string }[] = [];
  testo.split('\n').forEach((r, n) => {
    r = r.trim();
    if (!r) return;
    if (r.startsWith('## ')) tappe.push(r.slice(3));
    else if (r.startsWith('# ')) titolo = r.slice(2);
    else {
      const [nome, prima] = r.split(/:\s*/, 2);
      righe.push({ nome, tappa: tappe.length - 1, prima: prima ? split(prima) : [], dove: `${corto}:${n + 1}` });
    }
  });
  const disciplina = DISCIPLINE.find((d) => d.disciplina.en === titolo)?.disciplina;
  const livelli = Object.values(TAPPE);
  if (tappe.join() !== livelli.join()) errori.push(`${corto}: the levels must be ${livelli.join(', ')}`);
  if (!disciplina) { errori.push(`${corto}: the subject “${titolo}” is not on the map`); continue; }

  const nodi = new Map<string, Nodo>();
  const nodo = (chiave: string, dove: string, tappa: number) => {
    // Anche un nome può avere una barra («HIV/AIDS»): prima si cerca nella materia stessa.
    const qui = disciplina.rami.some((r) => r.voci.some((a) => a.en === chiave)), taglio = qui ? -1 : chiave.indexOf('/');
    const casa = taglio < 0 ? titolo : chiave.slice(0, taglio), nome = chiave.slice(taglio + 1);
    const l = LUOGHI.find((x) => x.disciplina.en === casa && x.argomento.en === nome);
    if (!l) return void errori.push(`${dove}: “${chiave}” is not on the map`);
    const n: Nodo = { nome, luogo: l, tappa, prima: [], ...(taglio >= 0 && { altra: casa }) };
    nodi.set(chiave, n);
    return n;
  };
  for (const r of righe) {
    if (nodi.has(r.nome)) errori.push(`${r.dove}: “${r.nome}” appears twice`);
    nodo(r.nome, r.dove, r.tappa);
  }
  for (const a of disciplina.rami.flatMap((r) => r.voci)) if (!nodi.has(a.en)) errori.push(`${corto}: “${a.en}” is missing`);
  for (const r of righe) for (const p of r.prima) {
    const n = nodi.get(r.nome), q = nodi.get(p) ?? (p.includes('/') ? nodo(p, r.dove, r.tappa) : undefined);
    if (!q) errori.push(`${r.dove}: the requirement “${p}” is not in the path`);
    else if (q.tappa > r.tappa && !q.altra) errori.push(`${r.dove}: “${p}” comes after “${r.nome}”`);
    else n?.prima.push(q);
  }

  // Giri a vuoto e prerequisiti già compresi in altri.
  const tutti = [...nodi.values()];
  const stato = new Map<Nodo, Set<Nodo> | null>();
  const prima = (n: Nodo): Set<Nodo> => {
    const fatto = stato.get(n);
    if (fatto) return fatto;
    if (fatto === null) { errori.push(`${corto}: “${n.nome}” ends up requiring itself`); return new Set(); }
    stato.set(n, null);
    const s = new Set<Nodo>();
    for (const p of n.prima) { s.add(p); prima(p).forEach((q) => s.add(q)); }
    stato.set(n, s);
    return s;
  };
  for (const n of tutti) for (const p of n.prima) {
    const altro = n.prima.find((q) => q !== p && prima(q).has(p));
    if (altro) errori.push(`${corto}: for “${n.nome}” it is enough to list “${altro.nome}”, which already requires “${p.nome}”`);
  }
  if (errori.length) continue;

  PERCORSI.set(disciplina.id, { disciplina: disciplina.nome, tappe: Object.keys(TAPPE), nodi: tutti });
}
if (errori.length) throw new Error(`The paths have ${errori.length} errors:\n${errori.join('\n')}`);
