// Risponde solo agli indirizzi che non hanno un file: quelli inglesi di una volta vanno ai nuovi, gli altri alla pagina «non trovata».
let vecchi;
export default {
  async fetch(richiesta, { ASSETS }) {
    const u = new URL(richiesta.url), [, lingua, materia, uno = '', ...resto] = u.pathname.split('/');
    if (lingua === 'en' && materia) {
      vecchi ??= await (await ASSETS.fetch(new URL('/old-addresses.json', u))).json();
      if (Object.hasOwn(vecchi, materia)) {
        const [nuova, argomenti] = vecchi[materia];
        const fine = uno === 'percorso' ? 'path' : Object.hasOwn(argomenti, uno) ? argomenti[uno] : uno;
        const p = ['', 'en', nuova, fine, ...resto].join('/').replace(/\/?$/, uno.includes('.') ? '' : '/');
        if (p !== u.pathname) return Response.redirect(u.origin + p + u.search, 301);
      }
    }
    return ASSETS.fetch(richiesta);
  },
};
