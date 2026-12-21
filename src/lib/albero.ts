import { getCollection, type CollectionEntry } from 'astro:content';
import { costruisciAlbero, statistiche, RAMI } from './albero-core.mjs';

export { RAMI };

export const MATERIE: Record<string, string> = {
  informatica: 'Informatica',
};

// Solo i nomi dei file del diario: il contenuto resta privato.
const diario = Object.keys(import.meta.glob('/studio/diario/*.md'))
  .map((p) => p.match(/(\d{4}-\d{2}-\d{2})\.md$/)?.[1])
  .filter((d): d is string => Boolean(d));

export async function caricaAlbero() {
  const voci = await getCollection('nodi');
  const perChiave = new Map<string, CollectionEntry<'nodi'>>();
  const grezzi = voci.map((v) => {
    const [materia, ...resto] = v.id.split('/');
    perChiave.set(v.id, v);
    return { materia, id: resto.join('/'), ...v.data };
  });
  const albero = costruisciAlbero(grezzi);
  return { albero, statistiche: statistiche(albero, diario), voce: (chiave: string) => perChiave.get(chiave)! };
}

export const ramo = (id: string) => RAMI.find((r) => r.id === id)!;

export const ETICHETTE_VISTA: Record<string, string> = {
  padroneggiato: 'Padroneggiato',
  completato: 'Completato',
  arrugginito: 'Da ripassare',
  'in-corso': 'In corso',
  consigliato: 'Consigliato',
  'da-studiare': 'Da studiare',
};

export function formatoData(d: string | null) {
  if (!d) return '';
  return new Date(d + 'T12:00:00Z').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
}
