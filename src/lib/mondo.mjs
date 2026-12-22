// La geografia della mappa: ogni ramo è un'isola, ogni argomento un luogo su una griglia.
// Misure in "pixel del mondo" (un pixel del disegno), non dello schermo.
import { RAMI, fatto } from './albero-core.mjs';

export const MONDO = { L: 1024, H: 600 };
const PASSO = { x: 56, y: 40 };

// cx, cy: centro dell'isola. col, righe: griglia. posti: dove sta ogni argomento [colonna, riga].
// eroe: dove sta il monumento dell'isola, sulla stessa griglia.
// Un argomento nuovo senza posto va da solo nella prima casella libera.
export const ISOLE = {
  macchina: {
    cx: 150, cy: 298, col: 4, righe: 3, eroe: [1.5, -0.62],
    posti: { bit: [0,1], 'logica-booleana': [0,0], 'porte-logiche': [1,0], 'aritmetica-binaria': [1,1], 'testo-codifiche': [0,2], cpu: [2,1], 'memoria-circuiti': [2,0], 'virgola-mobile': [1,2], assembly: [3,2], interrupt: [2,2], 'gerarchia-memoria': [3,1], 'gpu-parallelismo': [3,0] },
  },
  linguaggi: {
    cx: 442, cy: 116, col: 4, righe: 3, eroe: [3.05, 1.75],
    posti: { 'linker-loader': [3,0], tipi: [0,1], parsing: [0,2], funzionale: [2,2], 'compilatori-interpreti': [0,0], 'macchine-virtuali': [1,1], jit: [1,2], 'stack-heap': [1,0], puntatori: [2,0], 'gestione-memoria': [2,1] },
  },
  algoritmi: {
    cx: 478, cy: 306, col: 5, righe: 3, eroe: [4.05, 0.35],
    posti: { complessita: [0,0], ricorsione: [1,2], 'numeri-casuali': [4,1], 'array-liste': [1,0], 'programmazione-dinamica': [0,2], compressione: [2,2], 'hash-table': [2,0], 'ordinamento-ricerca': [1,1], alberi: [2,1], 'cache-lru': [3,0], 'heap-code': [3,2], grafi: [3,1], 'cammini-minimi': [4,2] },
  },
  teoria: {
    cx: 150, cy: 112, col: 3, righe: 2, eroe: [2.1, 0.75],
    posti: { informazione: [1,1], 'automi-regex': [1,0], computabilita: [0,0], 'p-np': [0,1] },
  },
  sistema: {
    cx: 424, cy: 492, col: 4, righe: 3, eroe: [3.05, 1.7],
    posti: { processi: [1,0], 'file-system': [1,1], 'shell-pipe': [1,2], 'memoria-virtuale': [2,1], container: [2,2], 'thread-concorrenza': [0,0], scheduler: [2,0] },
  },
  reti: {
    cx: 704, cy: 498, col: 4, righe: 2, eroe: [3.05, 0.2],
    posti: { 'pacchetti-ip': [0,0], tcp: [1,0], socket: [2,0], dns: [0,1], 'web-http': [1,1], protocolli: [2,1], 'event-loop': [3,1] },
  },
  dati: {
    cx: 784, cy: 122, col: 4, righe: 2, eroe: [3.05, 0.3],
    posti: { 'b-tree': [0,0], 'sql-relazionale': [0,1], transazioni: [1,1], git: [3,1], persistenza: [1,0], replica: [2,0], consenso: [2,1] },
  },
  sicurezza: {
    cx: 800, cy: 308, col: 4, righe: 2, eroe: [3.05, 0.25],
    posti: { 'cifratura-simmetrica': [0,0], 'chiave-pubblica': [0,1], tls: [1,1], 'hash-crittografici': [1,0], password: [2,0], 'buffer-overflow': [3,1], injection: [2,1] },
  },
  ia: {
    cx: 150, cy: 492, col: 4, righe: 2, eroe: [3.05, 0.8],
    posti: { 'imparare-dati': [0,0], 'discesa-gradiente': [0,1], 'reti-neurali': [1,1], embedding: [1,0], transformer: [2,0], llm: [2,1] },
  },
  vetta: {
    cx: 926, cy: 482, col: 2, righe: 2, eroe: [0.5, -0.75],
    posti: { 'mini-compilatore': [0, 0.35], 'mini-redis': [1, 0.35], 'mini-shell': [0, 1.35], 'mini-rete-neurale': [1, 1.35] },
  },
};

// Piccolo spostamento fisso per ogni id: così la griglia non si vede.
function scarto(id) {
  let h = 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return [(h % 9) - 4, ((h >> 5) % 5) - 2];
}

export function disponiMondo(albero, materia) {
  const nodi = [...albero.nodi.values()].filter((n) => n.materia === materia);
  const isole = [];
  const punti = new Map();

  for (const r of RAMI) {
    const dentro = nodi.filter((n) => n.ramo === r.id);
    const g = ISOLE[r.id];
    if (!dentro.length) continue;
    if (!g) throw new Error(`Il ramo «${r.nome}» non ha un'isola in src/lib/mondo.mjs`);
    const posto = ([c, q]) => [g.cx + (c - (g.col - 1) / 2) * PASSO.x, g.cy + (q - (g.righe - 1) / 2) * PASSO.y];
    const occupate = new Set(Object.values(g.posti).map(([c, q]) => `${c},${Math.round(q)}`));
    const libere = [];
    for (let q = 0; q < g.righe; q++) for (let c = 0; c < g.col; c++) if (!occupate.has(`${c},${q}`)) libere.push([c, q]);
    for (const n of dentro) {
      const cella = g.posti[n.id] ?? libere.shift();
      if (!cella) throw new Error(`${n.chiave}: sull'isola «${r.nome}» non c'è più posto, allarga la griglia in src/lib/mondo.mjs`);
      const [x, y] = posto(cella);
      const [dx, dy] = scarto(n.id);
      punti.set(n.chiave, { chiave: n.chiave, x: Math.round(x + dx), y: Math.round(y + dy), ramo: r.id, nodo: n });
    }
    const [ex, ey] = posto(g.eroe);
    isole.push({
      id: r.id, nome: r.nome, colore: r.colore, cx: g.cx, cy: g.cy,
      w: g.col * PASSO.x + 30, h: g.righe * PASSO.y + 34,
      eroe: [Math.round(ex), Math.round(ey)],
      fatti: dentro.filter(fatto).length, totale: dentro.length,
    });
  }

  // Sentieri dentro un'isola: solo i passaggi diretti. Se A porta a B e B a C, il tratto A-C non si disegna.
  const antenati = new Map();
  const risali = (k) => {
    if (!antenati.has(k)) {
      const s = new Set();
      for (const p of albero.nodi.get(k).prerequisiti) { s.add(p); for (const a of risali(p)) s.add(a); }
      antenati.set(k, s);
    }
    return antenati.get(k);
  };
  const sentieri = [];
  const conta = new Map();
  for (const n of nodi) {
    for (const p of n.prerequisiti) {
      const da = punti.get(p);
      if (!da) continue;
      const superfluo = n.prerequisiti.some((q) => q !== p && risali(q).has(p));
      if (da.ramo === n.ramo) { if (!superfluo) sentieri.push([p, n.chiave]); }
      else {
        const k = [da.ramo, n.ramo].join('|');
        conta.set(k, (conta.get(k) ?? 0) + 1);
      }
    }
  }
  // Rotte tra isole: solo dove un ramo appoggia davvero sull'altro (almeno due argomenti).
  const rotte = [...conta].filter(([, q]) => q >= 2).map(([k, q]) => ({ da: k.split('|')[0], a: k.split('|')[1], quanti: q }));

  // Tappe: tutto quello che conviene sapere prima, dalle basi in su.
  const tappe = (k) => [...risali(k)].sort((a, b) => albero.nodi.get(a).profondita - albero.nodi.get(b).profondita || a.localeCompare(b));

  // Prerequisiti diretti, senza quelli già compresi negli altri.
  const diretti = (k) => {
    const pre = albero.nodi.get(k).prerequisiti;
    return pre.filter((p) => !pre.some((q) => q !== p && risali(q).has(p)));
  };

  return { isole, punti: [...punti.values()], sentieri, rotte, tappe, diretti };
}

/** La parte che serve al disegno nel browser, senza i nodi interi. */
export function perDisegno(m) {
  return {
    isole: m.isole,
    sentieri: m.sentieri,
    rotte: m.rotte,
    punti: m.punti.map(({ chiave, x, y, ramo, nodo }) => ({ chiave, x, y, ramo, fatto: fatto(nodo) })),
  };
}
