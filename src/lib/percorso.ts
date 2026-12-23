// Il percorso di una disciplina: quali argomenti servono prima di altri, scritto in `mappa/percorsi/<disciplina>.md`.
// `# Disciplina`, `## Livello` (sempre Base, Intermedio, Avanzato), `Argomento: prerequisito, Altra disciplina/Argomento`.
// Si scrivono solo i prerequisiti diretti. Il disegno lo fa src/app/strada.ts.
import { DISCIPLINE, LUOGHI, type Luogo } from './mappa';

const testi = import.meta.glob<string>('../../mappa/percorsi/*.md', { query: '?raw', import: 'default', eager: true });
const errori: string[] = [];

export interface Nodo { nome: string; luogo: Luogo; tappa: number; prima: Nodo[]; altra?: string }
export interface Percorso { disciplina: string; tappe: string[]; nodi: Nodo[] }

export const PERCORSI = new Map<string, Percorso>();
for (const [file, testo] of Object.entries(testi)) {
  const corto = file.split('mappa/')[1];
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
      righe.push({ nome, tappa: tappe.length - 1, prima: prima ? prima.split(',').map((p) => p.trim()) : [], dove: `${corto}:${n + 1}` });
    }
  });
  const disciplina = DISCIPLINE.find((d) => d.disciplina.nome === titolo)?.disciplina;
  if (tappe.join() !== 'Base,Intermedio,Avanzato') errori.push(`${corto}: i livelli devono essere Base, Intermedio e Avanzato`);
  if (!disciplina) { errori.push(`${corto}: la disciplina «${titolo}» non è sulla mappa`); continue; }

  const nodi = new Map<string, Nodo>();
  const nodo = (chiave: string, dove: string, tappa: number) => {
    const taglio = chiave.indexOf('/');
    const casa = taglio < 0 ? titolo : chiave.slice(0, taglio), nome = chiave.slice(taglio + 1);
    const l = LUOGHI.find((x) => x.disciplina.nome === casa && x.argomento.nome === nome);
    if (!l) return void errori.push(`${dove}: «${chiave}» non è sulla mappa`);
    const n: Nodo = { nome, luogo: l, tappa, prima: [], ...(taglio >= 0 && { altra: casa }) };
    nodi.set(chiave, n);
    return n;
  };
  for (const r of righe) {
    if (nodi.has(r.nome)) errori.push(`${r.dove}: «${r.nome}» compare due volte`);
    nodo(r.nome, r.dove, r.tappa);
  }
  for (const a of disciplina.rami.flatMap((r) => r.voci)) if (!nodi.has(a.nome)) errori.push(`${corto}: manca «${a.nome}»`);
  for (const r of righe) for (const p of r.prima) {
    const n = nodi.get(r.nome), q = nodi.get(p) ?? (p.includes('/') ? nodo(p, r.dove, r.tappa) : undefined);
    if (!q) errori.push(`${r.dove}: il prerequisito «${p}» non è nel percorso`);
    else if (q.tappa > r.tappa && !q.altra) errori.push(`${r.dove}: «${p}» si incontra dopo «${r.nome}»`);
    else n?.prima.push(q);
  }

  // Giri a vuoto e prerequisiti già compresi in altri.
  const tutti = [...nodi.values()];
  const stato = new Map<Nodo, Set<Nodo> | null>();
  const prima = (n: Nodo): Set<Nodo> => {
    const fatto = stato.get(n);
    if (fatto) return fatto;
    if (fatto === null) { errori.push(`${corto}: «${n.nome}» finisce per richiedere sé stesso`); return new Set(); }
    stato.set(n, null);
    const s = new Set<Nodo>();
    for (const p of n.prima) { s.add(p); prima(p).forEach((q) => s.add(q)); }
    stato.set(n, s);
    return s;
  };
  for (const n of tutti) for (const p of n.prima) {
    const altro = n.prima.find((q) => q !== p && prima(q).has(p));
    if (altro) errori.push(`${corto}: a «${n.nome}» basta «${altro.nome}», che richiede già «${p.nome}»`);
  }
  if (errori.length) continue;

  PERCORSI.set(disciplina.id, { disciplina: titolo, tappe, nodi: tutti });
}
if (errori.length) throw new Error(`I percorsi hanno ${errori.length} errori:\n${errori.join('\n')}`);
