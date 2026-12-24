// Checks a file of topics without building the site: missing or extra topics, duplicates, size of the branches.
// Usage: node tools/check.mjs map/topics/genetics.md
import { readFileSync, readdirSync } from 'node:fs';
import { slug, split } from '../src/lib/names.mjs';
const expected = new Map();
for (const f of readdirSync('map').filter((f) => f.endsWith('.md'))) {
  let d;
  for (const r of readFileSync(`map/${f}`, 'utf8').split('\n')) {
    if (r.startsWith('## ')) expected.set(d = r.slice(3).trim(), []);
    else if (d && r.includes(':')) expected.get(d).push(...split(r.slice(r.indexOf(':') + 1)));
  }
}
let wrong = 0;
const error = (t) => { wrong++; console.log(t); };
for (const file of process.argv.slice(2)) {
  const lines = readFileSync(file, 'utf8').split('\n').map((r) => r.trim());
  const title = lines.find((r) => r.startsWith('# '))?.slice(2);
  const list = expected.get(title);
  if (!list) { error(`${file}: “${title}” is not a subject`); continue; }
  const topics = [];
  lines.forEach((r, i) => {
    if (r.startsWith('## ')) topics.push({ name: r.slice(3), branches: 0, seen: new Set() });
    else if (r && !r.startsWith('# ')) {
      const b = topics.at(-1), t = r.indexOf(':');
      if (t < 1 || !b) return error(`${file}:${i + 1}: cannot read “${r}”`);
      const name = r.slice(0, t), concepts = split(r.slice(t + 1));
      if (concepts.some((v) => !v)) error(`${file}:${i + 1}: empty name`);
      b.branches++;
      if (concepts.length < 3 || concepts.length > 8) error(`${file}:${i + 1}: “${b.name} / ${name}” has ${concepts.length} concepts (3-8)`);
      for (const v of concepts) { if (b.seen.has(slug(v))) error(`${file}:${i + 1}: “${v}” appears twice in “${b.name}”`); b.seen.add(slug(v)); }
    }
  });
  for (const a of list) if (!topics.some((b) => b.name === a)) error(`${file}: the topic “${a}” is missing`);
  for (const b of topics) {
    if (!list.includes(b.name)) error(`${file}: “${b.name}” is not a topic of ${title}`);
    if (b.branches < 3 || b.branches > 7) error(`${file}: “${b.name}” has ${b.branches} branches (3-7)`);
  }
  console.log(`${file}: ${topics.length} of ${list.length} topics, ${topics.reduce((n, b) => n + b.seen.size, 0)} concepts`);
}
process.exit(wrong ? 1 : 0);
