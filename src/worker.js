// Le pagine delle persone sono più dei 20.000 file che Cloudflare accetta gratis: strumenti/pacchetti.mjs le raggruppa in
// «/_persone/<lingua>/<numero>.json» e questo Worker le apre agli stessi indirizzi. Tutto il resto è servito come file.
import { pacchetto } from './pacchetti.js';

export default {
  async fetch(richiesta, env) {
    const url = new URL(richiesta.url);
    const [, inglese, nome, resto] = url.pathname.match(/^(\/en)?\/persone\/([^/]+)(\/(?:index\.html)?)?$/) ?? [];
    if (nome && (richiesta.method === 'GET' || richiesta.method === 'HEAD')) {
      const file = await env.ASSETS.fetch(new URL(`/_persone/${inglese ? 'en' : 'it'}/${pacchetto(nome)}.json`, url));
      const pagine = file.ok ? await file.json() : {};
      const pagina = Object.hasOwn(pagine, nome) && pagine[nome];
      if (pagina && resto !== '/') return Response.redirect(new URL(`${inglese ?? ''}/persone/${nome}/${url.search}`, url), 307);
      if (pagina) return new Response(pagina, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' } });
    }
    return env.ASSETS.fetch(richiesta);
  },
};
