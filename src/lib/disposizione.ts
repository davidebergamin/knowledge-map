// Dispone un centro, i suoi gruppi e le loro foglie su due lati, con un filo dal centro a ogni foglia.
// Tutte le misure sono percentuali del riquadro: il disegno si adatta allo schermo senza ricalcoli.

export interface Foglia { nome: string; id: string; href?: string; fuori?: { href: string; lingua: string }; anteprima?: string[] }
export interface Gruppo { nome: string; id: string; tinta: number; persone?: boolean; foglie: Foglia[] }

const SPAZIO = 0.7; // aria tra un gruppo e l'altro, in righe
const PASSO = 5.4; // distanza massima tra due righe: con poche voci il disegno resta raccolto
const CENTRO = 9; // metà larghezza lasciata al titolo
const n2 = (x: number) => x.toFixed(2);

// Con `divisi` l'ultimo gruppo sta da solo a destra.
export function disponi(gruppi: Gruppo[], divisi = false) {
  const totale = gruppi.reduce((n, g) => n + g.foglie.length, 0);
  let taglio = 1, scarto = Infinity, somma = 0;
  gruppi.slice(0, -1).forEach((g, i) => {
    somma += g.foglie.length;
    if (Math.abs(totale - 2 * somma) < scarto) { scarto = Math.abs(totale - 2 * somma); taglio = i + 1; }
  });

  if (divisi) taglio = gruppi.length - 1 || 1;

  const lati = [gruppi.slice(0, taglio), gruppi.slice(taglio)].map((lista, lato) => {
    const segno = lato ? 1 : -1;
    const quante = lista.reduce((n, g) => n + g.foglie.length, 0);
    const righe = quante + SPAZIO * (lista.length - 1);
    const passo = Math.min(97 / righe, PASSO);
    const fascio = Math.min(0.42, 17 / quante);
    let y = 50 - (righe * passo) / 2 + passo / 2;
    let filo = 0;

    return {
      righe,
      gruppi: lista.map((g) => {
        const alti = g.foglie.map((_, i) => y + i * passo);
        y += (g.foglie.length + SPAZIO) * passo;
        const meta = (alti[0] + alti.at(-1)!) / 2;
        const arco = (v: number) => 15 + 15.5 * Math.sqrt(Math.max(0, 1 - ((v - 50) / 51) ** 2));
        const nodo = 5.6 + arco(meta) * 0.38;
        return {
          ...g,
          x: 50 + segno * nodo,
          y: meta,
          foglie: g.foglie.map((f, i) => {
            const fx = arco(alti[i]);
            const da = 50 + (filo++ - (quante - 1) / 2) * fascio;
            const stretta = meta + (i - (g.foglie.length - 1) / 2) * 0.3;
            const p = (dx: number, dy: number) => `${n2(50 + segno * dx)} ${n2(dy)}`;
            const m1 = (CENTRO + nodo) / 2, m2 = (nodo + fx) / 2;
            return {
              ...f,
              x: fx,
              y: alti[i],
              filo: `M${p(CENTRO, da)}C${p(m1, da)} ${p(m1, stretta)} ${p(nodo, stretta)}C${p(m2, stretta)} ${p(m2, alti[i])} ${p(fx, alti[i])}`,
            };
          }),
        };
      }),
    };
  });
  return { lati, righe: Math.max(...lati.map((l) => l.righe)) };
}
