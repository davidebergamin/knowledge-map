// Il percorso di una disciplina: quali argomenti servono prima di altri, scritto in `mappa/percorsi/<disciplina>.md`.
// `# Disciplina`, `## Tappa` (la scuola in cui si incontra), `Argomento: prerequisito, Altra disciplina/Argomento`.
// Si scrivono solo i prerequisiti diretti: la posizione di ogni argomento si calcola da lì.
import { DISCIPLINE, LUOGHI, slug, type Luogo } from './mappa';
import { TAPPE, nome as nomeIn, type Lingua } from './lingua';

const testi = import.meta.glob<string>('../../mappa/percorsi/*.md', { query: '?raw', import: 'default', eager: true });
// Qui il colore distingue i rami: le tinte sono più lontane tra loro che nella vista Struttura.
const tinta = (l: Luogo) => l.area.tinta + (l.disciplina.rami.indexOf(l.ramo) - (l.disciplina.rami.length - 1) / 2) * 36;
const errori: string[] = [];

export interface Nodo { nome: string; luogo: Luogo; id: string; tinta: number; tappa: number; livello: number; prima: Nodo[]; altra?: string; href: string }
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
  if (!disciplina) { errori.push(`${corto}: la disciplina «${titolo}» non è sulla mappa`); continue; }

  const nodi = new Map<string, Nodo>();
  const nodo = (chiave: string, dove: string, tappa: number) => {
    const taglio = chiave.indexOf('/');
    const casa = taglio < 0 ? titolo : chiave.slice(0, taglio), nome = chiave.slice(taglio + 1);
    const l = LUOGHI.find((x) => x.disciplina.nome === casa && x.argomento.nome === nome);
    if (!l) return void errori.push(`${dove}: «${chiave}» non è sulla mappa`);
    const n: Nodo = {
      nome, luogo: l, id: taglio < 0 ? slug(nome) : `${l.disciplina.id}-${slug(nome)}`, tinta: tinta(l), tappa, livello: -1, prima: [],
      href: l.argomento.rami.length ? `/${l.disciplina.id}/${l.argomento.id}/` : `/${l.disciplina.id}/#${l.argomento.id}`, ...(taglio >= 0 && { altra: casa }),
    };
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

  // Livello: un gradino dopo il prerequisito più lontano, e mai prima che cominci la sua tappa. Chi parte da un'altra disciplina le lascia il primo posto.
  let inizio = 0;
  tappe.forEach((_, t) => {
    const suoi = tutti.filter((n) => n.tappa === t && !n.altra);
    const livello = (n: Nodo): number => (n.livello >= 0 ? n.livello : (n.livello = Math.max(inizio, n.prima.some((p) => p.altra) ? 1 : 0, ...n.prima.filter((p) => !p.altra).map((p) => livello(p) + 1))));
    inizio = Math.max(inizio, ...suoi.map(livello)) + 1;
  });
  for (const n of tutti) if (n.altra) {
    const dopo = tutti.filter((x) => x.prima.includes(n));
    n.livello = Math.max(0, Math.min(...dopo.map((x) => x.livello)) - 1);
    n.tappa = tutti.find((x) => !x.altra && x.livello === n.livello)?.tappa ?? 0;
  }
  PERCORSI.set(disciplina.id, { disciplina: titolo, tappe, nodi: tutti });
}
if (errori.length) throw new Error(`I percorsi hanno ${errori.length} errori:\n${errori.join('\n')}`);

// ——— Il disegno ———
// Un grafo a strati: ogni livello è una colonna (o una riga, sugli schermi stretti) e i fili lunghi passano tra i nomi.
// Le misure sono in «em»: il componente sceglie il corpo del testo perché tutto ci stia.

const LETTERA = 0.43; // larghezza media di una lettera
const larga = (righe: string[]) => Math.max(...righe.map((r) => r.length)) * LETTERA + 1;
const alta = (righe: string[]) => righe.length * 1.12 + 0.55;

/** Manda a capo un nome lungo nel modo che lo rende più stretto. */
export function aCapo(nome: string, massimo = 12): string[] {
  const p = nome.split(' ');
  if (nome.length <= massimo || p.length < 2) return [nome];
  let meglio = [nome], misura = Infinity;
  for (let i = 1; i < p.length; i++) for (let j = i; j <= p.length; j++) {
    const r = [p.slice(0, i), p.slice(i, j), p.slice(j)].filter((x) => x.length).map((x) => x.join(' '));
    const m = Math.max(...r.map((x) => x.length)) + r.length * 4.5;
    if (m < misura) { misura = m; meglio = r; }
  }
  return meglio;
}

interface Posto { nodo?: Nodo; da?: Nodo; strato: number; lato: number; lungo: number; y: number; catena?: Posto[]; prec: Posto[]; succ: Posto[] }

export function disegna(p: Percorso, verticale: boolean, lingua: Lingua) {
  const tappe = p.tappe.map((t) => (lingua === 'en' && TAPPE[t]) || t);
  const righe = new Map(p.nodi.map((n) => [n, aCapo(nomeIn(n.luogo.argomento, lingua), verticale ? 11 : 12)]));
  const quanti = Math.max(...p.nodi.map((n) => n.livello)) + 1;
  const strati: Posto[][] = [], tappaDi: number[] = [];
  const posti = new Map<Nodo, Posto>();
  for (let l = 0; l < quanti; l++) {
    const suoi = p.nodi.filter((n) => n.livello === l);
    const parti = Math.ceil(suoi.length / (verticale ? 5 : 13));
    for (let k = 0; k < parti; k++) {
      tappaDi.push(suoi[0].tappa);
      strati.push(suoi.filter((_, i) => i % parti === k).map((n) => {
        const r = righe.get(n)!;
        const posto: Posto = { nodo: n, strato: strati.length, lato: verticale ? larga(r) + 0.7 : alta(r) + 0.5, lungo: verticale ? alta(r) : larga(r), y: 0, prec: [], succ: [] };
        posti.set(n, posto);
        return posto;
      }));
    }
  }
  // Un nome manda un solo filo attraverso gli strati, da cui si staccano le diramazioni.
  const fili: { da: Nodo; a: Nodo; passi: Posto[] }[] = [];
  for (const n of p.nodi) {
    const io = posti.get(n)!;
    const dopo = p.nodi.filter((x) => x.prima.includes(n));
    const catena: Posto[] = [io];
    const lontano = Math.max(io.strato, ...dopo.map((x) => posti.get(x)!.strato));
    const passaggi: Posto[] = [];
    for (let s = io.strato + 1; s < lontano; s++) {
      const q: Posto = { da: n, strato: s, lato: verticale ? 0.7 : 0.5, lungo: 0, y: 0, catena: passaggi, prec: [], succ: [] };
      passaggi.push(q);
      strati[s].push(q);
      catena.push(q);
      const u = catena.at(-2)!;
      u.succ.push(q); q.prec.push(u);
    }
    for (const x of dopo) {
      const fine = posti.get(x)!, u = catena[fine.strato - io.strato - 1];
      u.succ.push(fine); fine.prec.push(u);
      fili.push({ da: n, a: x, passi: [...catena.slice(0, fine.strato - io.strato), fine] });
    }
  }

  // Ordine dentro gli strati: ognuno vicino alla media dei suoi vicini, tenendo la versione con meno incroci.
  const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const numera = () => strati.forEach((s) => s.forEach((q, i) => { q.y = (i + 0.5) / s.length; }));
  const incroci = () => {
    let n = 0;
    for (const s of strati) {
      const e = s.flatMap((q) => q.succ.map((r) => [q.y, r.y]));
      for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) if ((e[i][0] - e[j][0]) * (e[i][1] - e[j][1]) < 0) n++;
    }
    return n;
  };
  numera();
  let ordine = strati.map((s) => [...s]), minimo = incroci();
  for (let giro = 0; giro < 60; giro++) {
    const avanti = giro % 2 === 0;
    for (const s of avanti ? strati : [...strati].reverse()) {
      const peso = new Map(s.map((q) => { const v = avanti ? q.prec : q.succ; return [q, v.length ? media(v.map((r) => r.y)) : q.y]; }));
      s.sort((a, b) => peso.get(a)! - peso.get(b)!);
      s.forEach((q, i) => { q.y = (i + 0.5) / s.length; });
    }
    // Scambi tra vicini, finché tolgono incroci.
    for (const s of strati) for (let i = 0; i + 1 < s.length; i++) {
      const a = s[i], b = s[i + 1];
      const conta = (u: Posto, v: Posto) => [[u.prec, v.prec], [u.succ, v.succ]].reduce((n, [x, z]) => n + x.reduce((m, f) => m + z.filter((g) => g.y < f.y).length, 0), 0);
      if (conta(b, a) < conta(a, b)) { [s[i], s[i + 1]] = [b, a]; [a.y, b.y] = [b.y, a.y]; }
    }
    const ora = incroci();
    if (ora < minimo) { minimo = ora; ordine = strati.map((s) => [...s]); }
  }
  ordine.forEach((s, i) => { strati[i] = s; });

  // Posizioni: ognuno il più vicino possibile ai suoi vicini, senza toccare chi gli sta accanto.
  const ampiezza = Math.max(...strati.map((s) => s.reduce((n, q) => n + q.lato, 0))) * (verticale ? 1.02 : 1.05);
  const sistema = (s: Posto[], voluti: number[]) => {
    let o = 0;
    const scarti = s.map((q) => { const c = o + q.lato / 2; o += q.lato; return c; });
    const libero = ampiezza - o;
    const gruppi: { v: number; n: number; quanti: number }[] = [];
    voluti.forEach((v, i) => {
      gruppi.push({ v: v - scarti[i], n: s[i].catena ? 3 : 1, quanti: 1 });
      while (gruppi.length > 1 && gruppi.at(-2)!.v > gruppi.at(-1)!.v) {
        const b = gruppi.pop()!, a = gruppi.pop()!;
        gruppi.push({ v: (a.v * a.n + b.v * b.n) / (a.n + b.n), n: a.n + b.n, quanti: a.quanti + b.quanti });
      }
    });
    let i = 0;
    for (const g of gruppi) for (let k = 0; k < g.quanti; k++, i++) s[i].y = Math.min(libero, Math.max(0, g.v)) + scarti[i];
  };
  for (const s of strati) sistema(s, s.map((_, i) => (ampiezza * (i + 0.5)) / s.length));
  // Un filo che attraversa più strati resta dritto: tutti i suoi passaggi puntano alla stessa altezza.
  for (let giro = 0; giro < 400; giro++) for (const s of giro % 2 ? [...strati].reverse() : strati)
    sistema(s, s.map((q) => {
      const v = q.catena ?? [...q.prec, ...q.succ];
      return v.length ? media(v.map((r) => r.y)) : q.y;
    }));

  // Lungo il percorso: ogni strato è spesso quanto il suo nome più lungo, e prima di una tappa c'è il posto per il titolo.
  const ARIA = verticale ? 1.9 : strati.length > 13 ? 1.4 : 1.8, TITOLO = verticale ? 1.9 : 0.5, TESTA = verticale ? 0 : 2.6;
  let o = 0;
  const centri: number[] = [], spessi: number[] = [], inizi: number[] = [];
  strati.forEach((s, i) => {
    const w = Math.max(...s.map((q) => q.lungo));
    if (tappaDi[i] !== tappaDi[i - 1]) {
      // Il titolo di una tappa corta deve starci tutto.
      if (inizi.length && !verticale) o = Math.max(o, inizi.at(-1)! + tappe[inizi.length - 1].length * 0.52 + 0.8);
      inizi.push(o); o += TITOLO;
    }
    centri.push(o + w / 2); spessi.push(w);
    o += w + ARIA;
  });
  const lunghezza = o - ARIA + 0.3, larghezza = ampiezza + TESTA;
  const L = (v: number) => ((v / lunghezza) * 100).toFixed(2), T = (v: number) => (((v + TESTA) / larghezza) * 100).toFixed(2);
  const punto = (lungo: number, lato: number) => (verticale ? `${T(lato)} ${L(lungo)}` : `${L(lungo)} ${T(lato)}`);
  const tratto = (passi: Posto[]) => {
    const c = (q: Posto) => centri[q.strato];
    let x = c(passi[0]) + passi[0].lungo / 2, y = passi[0].y, d = `M${punto(x, y)}`;
    for (const q of passi.slice(1)) {
      const arrivo = q.nodo ? c(q) - q.lungo / 2 : c(q) - spessi[q.strato] / 2;
      const m = (x + arrivo) / 2;
      d += `C${punto(m, y)} ${punto(m, q.y)} ${punto(arrivo, q.y)}`;
      y = q.y; x = arrivo;
      if (!q.nodo) { x = c(q) + spessi[q.strato] / 2; d += `L${punto(x, y)}`; }
    }
    return d;
  };
  return {
    largo: verticale ? larghezza : lunghezza,
    alto: verticale ? lunghezza : larghezza,
    incroci: minimo,
    tappe: tappe.map((nome, i) => ({ nome, da: L(inizi[i]) })),
    posti: new Map(p.nodi.map((n) => { const q = posti.get(n)!; return [n, { righe: righe.get(n)!, x: verticale ? T(q.y) : L(centri[q.strato]), y: verticale ? L(centri[q.strato]) : T(q.y) }]; })),
    fili: fili.map((f) => ({ da: f.da, a: f.a, d: tratto(f.passi) })),
  };
}
