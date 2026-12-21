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

/**
 * Mappa a corsie: una corsia orizzontale per ramo, le colonne seguono la profondità
 * (a sinistra le basi, a destra gli argomenti che le usano). Coordinate in pixel reali.
 */
export function disponiMappa(albero, materia, { colonna = 124, riga = 92, margine = 36, bordoCorsia = 20 } = {}) {
  const nodi = [...albero.nodi.values()].filter((n) => n.materia === materia);
  const maxP = Math.max(...nodi.map((n) => n.profondita));
  const rami = RAMI.filter((r) => nodi.some((n) => n.ramo === r.id));

  // Celle (ramo, colonna) → nodi impilati.
  const celle = new Map();
  for (const n of nodi) {
    const k = `${n.ramo}|${n.profondita}`;
    if (!celle.has(k)) celle.set(k, []);
    celle.get(k).push(n);
  }

  const corsie = [];
  let y = 0;
  const punti = new Map();
  for (const r of rami) {
    let pila = 1;
    for (let p = 0; p <= maxP; p++) pila = Math.max(pila, celle.get(`${r.id}|${p}`)?.length ?? 0);
    const altezza = bordoCorsia * 2 + pila * riga;
    corsie.push({ ...r, y, altezza });
    for (let p = 0; p <= maxP; p++) {
      const cella = celle.get(`${r.id}|${p}`) ?? [];
      // Dentro la cella: prima chi ha prerequisiti più in alto, per incrociare meno.
      const altezzaMedia = (n) => {
        const ys = n.prerequisiti.map((c) => punti.get(c)?.y).filter((v) => v != null);
        return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : 0;
      };
      cella.sort((a, b) => altezzaMedia(a) - altezzaMedia(b) || a.titolo.localeCompare(b.titolo));
      const vuoto = (pila - cella.length) * riga;
      cella.forEach((n, i) => {
        punti.set(n.chiave, {
          x: margine + p * colonna + colonna / 2,
          y: y + bordoCorsia + vuoto / 2 + i * riga + 22,
          nodo: n,
        });
      });
    }
    y += altezza;
  }

  // Archi a gomito, in stile pixel: escono a destra, salgono o scendono poco prima del nodo di arrivo.
  const archi = [];
  for (const { nodo } of punti.values()) {
    nodo.prerequisiti.forEach((p, i) => {
      const da = punti.get(p);
      const a = punti.get(nodo.chiave);
      if (!da) return;
      const scarto = ((i * 7 + (nodo.profondita % 3) * 5) % 18) - 9;
      const xGomito = Math.round(a.x - colonna / 2 + 14 + scarto);
      archi.push({
        da: p,
        a: nodo.chiave,
        d: `M ${da.x} ${da.y} H ${xGomito} V ${a.y} H ${a.x}`,
      });
    });
  }

  // Ponti: curve morbide, una sola per coppia. Si vedono solo quando un argomento è scelto.
  const ponti = [];
  const visti = new Set();
  for (const { nodo } of punti.values()) {
    for (const c of nodo.collegati) {
      const coppia = [nodo.chiave, c].sort().join('|');
      const da = punti.get(nodo.chiave);
      const a = punti.get(c);
      if (visti.has(coppia) || !a) continue;
      visti.add(coppia);
      const mx = (da.x + a.x) / 2;
      const my = (da.y + a.y) / 2 - Math.min(80, Math.abs(a.x - da.x) / 4 + 20);
      ponti.push({ da: nodo.chiave, a: c, d: `M ${da.x} ${da.y} Q ${mx} ${my} ${a.x} ${a.y}` });
    }
  }

  return {
    larghezza: margine * 2 + (maxP + 1) * colonna,
    altezza: y,
    corsie,
    punti: [...punti.values()],
    archi,
    ponti,
  };
}
