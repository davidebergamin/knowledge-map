// The format of the files in `map/`. Shared by the site and by the scripts in `tools/`, so it is plain JavaScript.
/** Splits a list of names on commas. A name that contains a comma is written in double quotes. */
export function split(text) {
  const names = [];
  let name = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') { if (quoted && text[i + 1] === '"') { name += c; i++; } else quoted = !quoted; }
    else if (c === ',' && !quoted) { names.push(name.trim()); name = ''; }
    else name += c;
  }
  return [...names, name.trim()];
}
/** The address of a name. */
export const slug = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\+/g, 'p').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
