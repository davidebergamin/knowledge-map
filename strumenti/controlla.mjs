// Controlla un file di dettaglio senza fare il build: argomenti che mancano o avanzano, doppioni, misure dei rami.
// Uso: node strumenti/controlla.mjs mappa/dettagli/genetica.md
import { readFileSync, readdirSync } from 'node:fs';
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const attesi = new Map();
for (const f of readdirSync('mappa').filter((f) => f.endsWith('.md'))) {
  let d;
  for (const r of readFileSync(`mappa/${f}`, 'utf8').split('\n')) {
    if (r.startsWith('## ')) attesi.set(d = r.slice(3).trim(), []);
    else if (d && r.includes(':')) attesi.get(d).push(...r.slice(r.indexOf(':') + 1).split(',').map((x) => x.trim()));
  }
}
let male = 0;
const errore = (t) => { male++; console.log(t); };
for (const file of process.argv.slice(2)) {
  const righe = readFileSync(file, 'utf8').split('\n').map((r) => r.trim());
  const titolo = righe.find((r) => r.startsWith('# '))?.slice(2);
  const lista = attesi.get(titolo);
  if (!lista) { errore(`${file}: «${titolo}» non è una disciplina`); continue; }
  const blocchi = [];
  righe.forEach((r, i) => {
    if (r.startsWith('## ')) blocchi.push({ nome: r.slice(3), rami: [], persone: null, visti: new Set() });
    else if (r && !r.startsWith('# ')) {
      const b = blocchi.at(-1), t = r.indexOf(':');
      if (t < 1 || !b) return errore(`${file}:${i + 1}: riga non capita «${r}»`);
      const nome = r.slice(0, t), voci = r.slice(t + 1).split(',').map((x) => x.trim());
      if (voci.some((v) => !v)) errore(`${file}:${i + 1}: nome vuoto`);
      if (nome === 'Persone') { b.persone = voci; if (new Set(voci).size < voci.length) errore(`${file}:${i + 1}: persona ripetuta`); return; }
      b.rami.push(nome);
      if (voci.length < 3 || voci.length > 8) errore(`${file}:${i + 1}: «${b.nome} / ${nome}» ha ${voci.length} concetti (3-8)`);
      for (const v of voci) { if (b.visti.has(slug(v))) errore(`${file}:${i + 1}: «${v}» compare due volte in «${b.nome}»`); b.visti.add(slug(v)); if (v.length > 38) errore(`${file}:${i + 1}: «${v}» è troppo lungo`); }
    }
  });
  for (const a of lista) if (!blocchi.some((b) => b.nome === a)) errore(`${file}: manca l'argomento «${a}»`);
  for (const b of blocchi) {
    if (!lista.includes(b.nome)) errore(`${file}: «${b.nome}» non è un argomento di ${titolo}`);
    if (b.rami.length < 3 || b.rami.length > 7) errore(`${file}: «${b.nome}» ha ${b.rami.length} rami (3-7)`);
    if (!b.persone || b.persone.length < 3 || b.persone.length > 12) console.log(`avviso: «${b.nome}» ha ${b.persone?.length ?? 0} persone`);
  }
  console.log(`${file}: ${blocchi.length} di ${lista.length} argomenti, ${blocchi.reduce((n, b) => n + b.visti.size, 0)} concetti`);
}
process.exit(male ? 1 : 0);
