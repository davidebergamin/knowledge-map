// Legge la mappa dai file di testo in `mappa/` e controlla che sia scritta bene.
// Ogni file è un'area: `# Area`, `## Disciplina`, poi una riga per ramo: `Ramo: argomento, argomento`.

export interface Ramo { nome: string; id: string; argomenti: { nome: string; id: string }[] }
export interface Disciplina { nome: string; id: string; rami: Ramo[] }
export interface Area { nome: string; tinta: number; discipline: Disciplina[] }

export const slug = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const file = import.meta.glob<string>('../../mappa/*.md', { query: '?raw', import: 'default', eager: true });

function leggi(): Area[] {
  const errori: string[] = [];
  const percorsi = Object.keys(file).sort();
  const pagine = new Set<string>();

  const aree = percorsi.map((percorso, i): Area => {
    // Le tinte fanno il giro completo dei colori: aree vicine, colori vicini.
    const area: Area = { nome: '', tinta: (255 + (360 / percorsi.length) * i) % 360, discipline: [] };
    let id = new Set<string>();
    file[percorso].split('\n').forEach((riga, n) => {
      const dove = `${percorso.split('/').pop()}:${n + 1}`;
      const prendi = (nome: string) => {
        const s = slug(nome);
        if (!s) errori.push(`${dove}: nome vuoto`);
        if (id.has(s)) errori.push(`${dove}: «${nome}» compare due volte nella stessa disciplina`);
        id.add(s);
        return { nome, id: s };
      };
      riga = riga.trim();
      if (!riga) return;
      if (riga.startsWith('## ')) {
        const nome = riga.slice(3);
        if (pagine.has(slug(nome))) errori.push(`${dove}: la disciplina «${nome}» esiste già`);
        pagine.add(slug(nome));
        id = new Set();
        area.discipline.push({ nome, id: slug(nome), rami: [] });
      } else if (riga.startsWith('# ')) {
        area.nome = riga.slice(2);
      } else {
        const taglio = riga.indexOf(':');
        const disciplina = area.discipline.at(-1);
        if (taglio < 1 || !disciplina) return void errori.push(`${dove}: riga non capita «${riga}»`);
        const nome = riga.slice(0, taglio);
        disciplina.rami.push({
          nome,
          id: `ramo-${slug(nome)}`,
          argomenti: riga.slice(taglio + 1).split(',').map((a) => prendi(a.trim())),
        });
      }
    });
    if (!area.nome) errori.push(`${percorso}: manca il nome dell'area`);
    for (const d of area.discipline) if (d.rami.length < 3) errori.push(`${percorso}: «${d.nome}» ha meno di 3 rami`);
    return area;
  });

  if (errori.length) throw new Error(`La mappa ha ${errori.length} errori:\n${errori.join('\n')}`);
  return aree;
}

export const AREE = leggi();
export const DISCIPLINE = AREE.flatMap((area) => area.discipline.map((disciplina) => ({ area, disciplina })));
export const QUANTI = DISCIPLINE.reduce((n, { disciplina }) => n + disciplina.rami.reduce((m, r) => m + r.argomenti.length, 0), 0);
