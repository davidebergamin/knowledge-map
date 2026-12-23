// Dopo il build, prima del deploy: raggruppa le pagine delle persone di dist/ nei pacchetti che legge src/worker.js.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { PACCHETTI, pacchetto } from '../src/pacchetti.js';

for (const [lingua, cartella] of [['it', 'dist/persone'], ['en', 'dist/en/persone']]) {
  if (!existsSync(cartella)) throw new Error(`Manca ${cartella}: prima serve «npm run build».`);
  const gruppi = Array.from({ length: PACCHETTI }, () => ({}));
  const nomi = readdirSync(cartella);
  for (const nome of nomi) gruppi[pacchetto(nome)][nome] = readFileSync(`${cartella}/${nome}/index.html`, 'utf8');
  mkdirSync(`dist/_persone/${lingua}`, { recursive: true });
  gruppi.forEach((g, i) => writeFileSync(`dist/_persone/${lingua}/${i}.json`, JSON.stringify(g)));
  rmSync(cartella, { recursive: true });
  console.log(`${lingua}: ${nomi.length} persone in ${PACCHETTI} pacchetti, il più pieno ne ha ${Math.max(...gruppi.map((g) => Object.keys(g).length))}`);
}
const file = readdirSync('dist', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).length;
console.log(`${file} file da pubblicare`);
if (file > 20000) throw new Error('Troppi file: il piano gratuito di Cloudflare ne accetta 20.000.');
