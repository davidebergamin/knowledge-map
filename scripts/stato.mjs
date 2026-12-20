// `npm run stato`: dove sei nell'albero, cosa puoi studiare, cosa va ripassato.
// Lo usano anche i comandi /studia, /ripasso, /boss per non dover leggere tutti i file.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { costruisciAlbero, statistiche, oggiRoma } from '../src/lib/albero-core.mjs';

const radice = new URL('..', import.meta.url).pathname;
const cartellaAlbero = join(radice, 'albero');
const grezzi = [];
for (const materia of readdirSync(cartellaAlbero)) {
  const dir = join(cartellaAlbero, materia);
  for (const file of readdirSync(dir).filter((f) => /\.mdx?$/.test(f))) {
    const testo = readFileSync(join(dir, file), 'utf8');
    const m = testo.match(/^---\n([\s\S]*?)\n---/);
    if (!m) throw new Error(`${materia}/${file}: manca il frontmatter`);
    grezzi.push({ materia, id: file.replace(/\.mdx?$/, ''), ...parse(m[1]) });
  }
}
const dirDiario = join(radice, 'studio', 'diario');
const date = existsSync(dirDiario) ? readdirSync(dirDiario).filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f)).map((f) => f.slice(0, 10)) : [];

const albero = costruisciAlbero(grezzi, oggiRoma());
const s = statistiche(albero, date);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ oggi: albero.oggi, ...s, disponibili: s.disponibili.map((n) => n.chiave), daRipassare: s.daRipassare.map((n) => n.chiave), inCorso: [...albero.nodi.values()].filter((n) => n.stato === 'in-corso').map((n) => n.chiave) }, null, 2));
} else {
  console.log(`Oggi ${albero.oggi}. Livello ${s.livello}, ${s.xp} XP. Padroneggiati ${s.padroneggiati} su ${s.totale}. Serie: ${s.serie} giorni.`);
  const inCorso = [...albero.nodi.values()].filter((n) => n.stato === 'in-corso');
  if (inCorso.length) console.log('\nIn corso:\n' + inCorso.map((n) => `  ${n.chiave}  ${n.titolo}`).join('\n'));
  if (s.daRipassare.length) console.log('\nDa ripassare oggi:\n' + s.daRipassare.map((n) => `  ${n.chiave}  (scadeva il ${n.prossimo_ripasso})`).join('\n'));
  console.log('\nDisponibili:\n' + s.disponibili.map((n) => `  ${n.chiave}  ${n.titolo}: ${n.gancio}`).join('\n'));
}
