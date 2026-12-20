// Logica dell'albero, senza dipendenze: la usano sia il sito (Astro) sia `npm run stato`.

export const RAMI = [
  { id: 'macchina', nome: 'La macchina', colore: '#8a5a3b' },
  { id: 'linguaggi', nome: 'Linguaggi', colore: '#5d7a35' },
  { id: 'algoritmi', nome: 'Strutture dati e algoritmi', colore: '#2c6e6a' },
  { id: 'teoria', nome: 'Teoria', colore: '#4f5b8c' },
  { id: 'sistema', nome: 'Sistema operativo', colore: '#7a4b80' },
  { id: 'reti', nome: 'Reti', colore: '#2f69a3' },
  { id: 'dati', nome: 'Dati e persistenza', colore: '#a06d1f' },
  { id: 'vetta', nome: 'La vetta', colore: '#b0303f' },
];
const ORDINE_RAMI = Object.fromEntries(RAMI.map((r, i) => [r.id, i]));

export const STATI = ['da-studiare', 'in-corso', 'padroneggiato'];

// Giorni tra un ripasso e il successivo, in base a quanti ripassi sono già riusciti.
export const INTERVALLI = [3, 7, 16, 35, 90, 180];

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
 * nodiGrezzi: [{ materia, id, titolo, ramo, prerequisiti, gancio, stato, padroneggiato_il, ripassi, prossimo_ripasso }]
 * Gli id dei prerequisiti sono locali alla materia ("bit"), oppure completi ("matematica/logaritmi").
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
      ripassi: g.ripassi ?? 0,
      padroneggiato_il: comeData(g.padroneggiato_il),
      prossimo_ripasso: comeData(g.prossimo_ripasso),
      figli: [],
    });
  }

  for (const n of nodi.values()) {
    for (const p of n.prerequisiti) {
      if (!nodi.has(p)) errori.push(`${n.chiave}: il prerequisito «${p}» non esiste`);
      else nodi.get(p).figli.push(n.chiave);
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

  const padroneggiato = (chiave) => nodi.get(chiave).stato === 'padroneggiato';

  for (const n of nodi.values()) {
    n.profondita = profondita.get(n.chiave);
    if (n.stato === 'padroneggiato') {
      n.vista = n.prossimo_ripasso && n.prossimo_ripasso <= oggi ? 'arrugginito' : 'padroneggiato';
    } else if (n.stato === 'in-corso') {
      n.vista = 'in-corso';
    } else {
      n.vista = n.prerequisiti.every(padroneggiato) ? 'disponibile' : 'bloccato';
    }
    // Quanti nodi stanno sopra questo: serve a ingrossare i rami vicino alle radici.
    n.discendenti = 0;
  }
  for (const n of nodi.values()) {
    const visti = new Set();
    const pila = [...n.figli];
    while (pila.length) {
      const c = pila.pop();
      if (visti.has(c)) continue;
      visti.add(c);
      pila.push(...nodi.get(c).figli);
    }
    n.discendenti = visti.size;
  }

  return { nodi, oggi };
}

export function statistiche(albero, dateDiario = []) {
  const tutti = [...albero.nodi.values()];
  const padroneggiati = tutti.filter((n) => n.stato === 'padroneggiato');
  const xp = padroneggiati.length * XP_PADRONEGGIATO + tutti.reduce((s, n) => s + n.ripassi * XP_RIPASSO, 0);
  // Livello n richiede 100·n² XP in tutto: il primo arriva presto, poi serve sempre più costanza.
  const livello = Math.floor(Math.sqrt(xp / 100)) + 1;
  const xpLivello = 100 * (livello - 1) ** 2;
  const xpProssimo = 100 * livello ** 2;
  return {
    totale: tutti.length,
    padroneggiati: padroneggiati.length,
    inCorso: tutti.filter((n) => n.stato === 'in-corso').length,
    disponibili: tutti.filter((n) => n.vista === 'disponibile'),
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
 * Disposizione a strati: le radici in basso, la vetta in alto.
 * Restituisce coordinate in un viewBox largo `larghezza`.
 */
export function disponi(albero, materia, { larghezza = 1000, passo = 112, margine = 70, terra = 120 } = {}) {
  const nodi = [...albero.nodi.values()].filter((n) => n.materia === materia);
  const maxP = Math.max(...nodi.map((n) => n.profondita));
  const strati = Array.from({ length: maxP + 1 }, () => []);
  for (const n of nodi) strati[n.profondita].push(n);
  for (const s of strati) s.sort((a, b) => ORDINE_RAMI[a.ramo] - ORDINE_RAMI[b.ramo] || a.titolo.localeCompare(b.titolo));

  const pos = new Map();
  const aggiornaPos = () => strati.forEach((s) => s.forEach((n, i) => pos.set(n.chiave, (i + 1) / (s.length + 1))));
  aggiornaPos();
  const media = (chiavi) => {
    const v = chiavi.filter((c) => pos.has(c)).map((c) => pos.get(c));
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  // Baricentri: qualche passata su e giù per ridurre gli incroci.
  for (let giro = 0; giro < 6; giro++) {
    const salita = giro % 2 === 0;
    const indici = salita ? strati.map((_, i) => i).slice(1) : strati.map((_, i) => i).reverse().slice(1);
    for (const i of indici) {
      const s = strati[i];
      const chiaveOrd = new Map(s.map((n) => [n.chiave, media(salita ? n.prerequisiti : n.figli) ?? pos.get(n.chiave)]));
      s.sort((a, b) => chiaveOrd.get(a.chiave) - chiaveOrd.get(b.chiave));
      aggiornaPos();
    }
  }

  const altezza = margine + maxP * passo + terra + margine / 2;
  const yDi = (p) => margine + (maxP - p) * passo;
  const utile = larghezza - 2 * margine;
  const punti = new Map();
  for (const s of strati) {
    s.forEach((n, i) => {
      // Strati con un solo nodo restano al centro; gli altri si allargano in proporzione.
      const x = margine + ((i + 1) / (s.length + 1)) * utile;
      punti.set(n.chiave, { x, y: yDi(n.profondita), nodo: n });
    });
  }
  const archi = [];
  for (const { nodo } of punti.values()) {
    for (const p of nodo.prerequisiti) {
      if (!punti.has(p)) continue;
      archi.push({ da: punti.get(p), a: punti.get(nodo.chiave) });
    }
  }
  return { larghezza, altezza, punti: [...punti.values()], archi, yTerra: yDi(0) + 64 };
}
