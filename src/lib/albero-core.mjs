// Logica dell'albero, senza dipendenze: la usano sia il sito (Astro) sia `npm run stato`.

// Ogni ramo ha un colore e una piccola icona in pixel (righe di 9 caratteri, # = pixel acceso).
export const RAMI = [
  {
    id: 'macchina',
    nome: 'La macchina',
    colore: '#c0703f',
    icona: ['.#.#.#.#.', '#########', '##.....##', '#..###..#', '#..###..#', '#..###..#', '##.....##', '#########', '.#.#.#.#.'],
  },
  {
    id: 'linguaggi',
    nome: 'Linguaggi',
    colore: '#6f9a3c',
    icona: ['.........', '..#...#..', '.#.....#.', '#...#...#', '#..#....#', '#.#.....#', '.#.....#.', '..#...#..', '.........'],
  },
  {
    id: 'algoritmi',
    nome: 'Strutture dati e algoritmi',
    colore: '#2f8f86',
    icona: ['....#....', '...###...', '....#....', '..#...#..', '.###.###.', '..#...#..', '.#.#.#.#.', '###.#.###', '.#.....#.'],
  },
  {
    id: 'teoria',
    nome: 'Teoria',
    colore: '#5b67b0',
    icona: ['.........', '.........', '.##...##.', '#..#.#..#', '#...#...#', '#..#.#..#', '.##...##.', '.........', '.........'],
  },
  {
    id: 'sistema',
    nome: 'Sistema operativo',
    colore: '#8b5a9a',
    icona: ['#########', '#.......#', '#.#.....#', '#..#....#', '#.#..##.#', '#.......#', '#########', '...###...', '.#######.'],
  },
  {
    id: 'reti',
    nome: 'Reti',
    colore: '#3a76b8',
    icona: ['...###...', '..#####..', '...###...', '....#....', '#########', '#...#...#', '#...#...#', '###.#.###', '###.#.###'],
  },
  {
    id: 'dati',
    nome: 'Dati e persistenza',
    colore: '#b98a1e',
    icona: ['.#######.', '#.......#', '.#######.', '#.......#', '.#######.', '#.......#', '.#######.', '#.......#', '.#######.'],
  },
  {
    id: 'sicurezza',
    nome: 'Sicurezza',
    colore: '#c24b5a',
    icona: ['...###...', '..#...#..', '..#...#..', '.#######.', '.###.###.', '.###.###.', '.####.##.', '.#######.', '.........'],
  },
  {
    id: 'ia',
    nome: 'Intelligenza artificiale',
    colore: '#d0679b',
    icona: ['....#....', '...###...', '#.#####.#', '.#######.', '##.###.##', '.#######.', '#.#####.#', '...###...', '....#....'],
  },
  {
    id: 'vetta',
    nome: 'Progetti finali',
    colore: '#e0a32e',
    icona: ['....#....', '....##...', '....###..', '....#....', '....#....', '...###...', '..#####..', '.#######.', '#########'],
  },
];
const ORDINE_RAMI = Object.fromEntries(RAMI.map((r, i) => [r.id, i]));

// completato = studiato e capito; padroneggiato = ha superato anche il boss.
export const STATI = ['da-studiare', 'in-corso', 'completato', 'padroneggiato'];
const FATTI = new Set(['completato', 'padroneggiato']);
export const fatto = (n) => FATTI.has(n.stato);

// Giorni tra un ripasso e il successivo, in base a quanti ripassi sono già riusciti.
export const INTERVALLI = [3, 7, 16, 35, 90, 180];

export const XP_COMPLETATO = 50;
export const XP_PADRONEGGIATO = 100;
export const XP_RIPASSO = 20;

export function oggiRoma() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
}

export function comeData(valore) {
  if (valore == null || valore === '') return null;
  if (valore instanceof Date) return valore.toISOString().slice(0, 10);
  return String(valore).slice(0, 10);
}

/**
 * nodiGrezzi: [{ materia, id, titolo, ramo, prerequisiti, gancio, stato, completato_il, padroneggiato_il, ripassi, prossimo_ripasso }]
 * Gli id dei prerequisiti sono locali alla materia ("bit"), oppure completi ("matematica/logaritmi").
 * I prerequisiti sono consigli, non lucchetti: qualsiasi nodo si può studiare quando si vuole.
 */
export function costruisciAlbero(nodiGrezzi, oggi = oggiRoma()) {
  const nodi = new Map();
  const errori = [];

  for (const g of nodiGrezzi) {
    const chiave = `${g.materia}/${g.id}`;
    if (!ORDINE_RAMI.hasOwnProperty(g.ramo)) errori.push(`${chiave}: ramo «${g.ramo}» non esiste`);
    if (!STATI.includes(g.stato)) errori.push(`${chiave}: stato «${g.stato}» non esiste (usa ${STATI.join(', ')})`);
    nodi.set(chiave, {
      ...g,
      chiave,
      prerequisiti: (g.prerequisiti ?? []).map((p) => (p.includes('/') ? p : `${g.materia}/${p}`)),
      ponti: (g.ponti ?? []).map((p) => (p.includes('/') ? p : `${g.materia}/${p}`)),
      ripassi: g.ripassi ?? 0,
      completato_il: comeData(g.completato_il),
      padroneggiato_il: comeData(g.padroneggiato_il),
      prossimo_ripasso: comeData(g.prossimo_ripasso),
      figli: [],
      collegati: [],
    });
  }

  for (const n of nodi.values()) {
    for (const p of n.prerequisiti) {
      if (!nodi.has(p)) errori.push(`${n.chiave}: il prerequisito «${p}» non esiste`);
      else nodi.get(p).figli.push(n.chiave);
    }
  }
  // Ponti: collegamenti tra argomenti che non sono prerequisiti. Valgono nei due sensi.
  for (const n of nodi.values()) {
    for (const p of n.ponti) {
      const altro = nodi.get(p);
      if (!altro) errori.push(`${n.chiave}: il ponte «${p}» non esiste`);
      else if (p === n.chiave) errori.push(`${n.chiave}: un ponte verso sé stesso`);
      else if (n.prerequisiti.includes(p) || altro.prerequisiti.includes(n.chiave))
        errori.push(`${n.chiave}: «${p}» è già un prerequisito, non serve come ponte`);
      else {
        if (!n.collegati.includes(p)) n.collegati.push(p);
        if (!altro.collegati.includes(n.chiave)) altro.collegati.push(n.chiave);
      }
    }
  }
  if (errori.length) throw new Error('Albero non valido:\n- ' + errori.join('\n- '));

  // Profondità = percorso più lungo dalle radici. Trova anche i cicli.
  const profondita = new Map();
  const inVisita = new Set();
  const calcola = (chiave, percorso) => {
    if (profondita.has(chiave)) return profondita.get(chiave);
    if (inVisita.has(chiave)) throw new Error(`Albero non valido: ciclo di prerequisiti ${[...percorso, chiave].join(' → ')}`);
    inVisita.add(chiave);
    const n = nodi.get(chiave);
    const d = n.prerequisiti.length ? 1 + Math.max(...n.prerequisiti.map((p) => calcola(p, [...percorso, chiave]))) : 0;
    inVisita.delete(chiave);
    profondita.set(chiave, d);
    return d;
  };
  for (const chiave of nodi.keys()) calcola(chiave, []);

  for (const n of nodi.values()) {
    n.profondita = profondita.get(n.chiave);
    if (fatto(n)) {
      n.vista = n.prossimo_ripasso && n.prossimo_ripasso <= oggi ? 'arrugginito' : n.stato;
    } else if (n.stato === 'in-corso') {
      n.vista = 'in-corso';
    } else {
      // Consigliato: tutte le basi ci sono già. Gli altri si possono aprire lo stesso.
      n.vista = n.prerequisiti.every((p) => fatto(nodi.get(p))) ? 'consigliato' : 'da-studiare';
    }
  }

  return { nodi, oggi };
}

export function statistiche(albero, dateDiario = []) {
  const tutti = [...albero.nodi.values()];
  const completati = tutti.filter((n) => n.stato === 'completato').length;
  const padroneggiati = tutti.filter((n) => n.stato === 'padroneggiato').length;
  const xp = completati * XP_COMPLETATO + padroneggiati * XP_PADRONEGGIATO + tutti.reduce((s, n) => s + n.ripassi * XP_RIPASSO, 0);
  // Livello n richiede 100·n² XP in tutto: il primo arriva presto, poi serve sempre più costanza.
  const livello = Math.floor(Math.sqrt(xp / 100)) + 1;
  const xpLivello = 100 * (livello - 1) ** 2;
  const xpProssimo = 100 * livello ** 2;
  return {
    totale: tutti.length,
    fatti: completati + padroneggiati,
    completati,
    padroneggiati,
    inCorso: tutti.filter((n) => n.stato === 'in-corso'),
    consigliati: tutti.filter((n) => n.vista === 'consigliato'),
    daRipassare: tutti.filter((n) => n.vista === 'arrugginito'),
    xp,
    livello,
    progressoLivello: (xp - xpLivello) / (xpProssimo - xpLivello),
    xpProssimo,
    serie: serieGiorni(dateDiario, albero.oggi),
  };
}

/** Giorni di studio consecutivi fino a oggi (o fino a ieri, se oggi non hai ancora studiato). */
export function serieGiorni(date, oggi) {
  const giorni = new Set(date.map(comeData));
  const meno1 = (d) => {
    const t = new Date(d + 'T12:00:00Z');
    t.setUTCDate(t.getUTCDate() - 1);
    return t.toISOString().slice(0, 10);
  };
  let giorno = giorni.has(oggi) ? oggi : meno1(oggi);
  let serie = 0;
  while (giorni.has(giorno)) {
    serie++;
    giorno = meno1(giorno);
  }
  return serie;
}
