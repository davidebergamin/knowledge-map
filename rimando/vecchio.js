// Rimanda ogni pagina del vecchio indirizzo alla stessa pagina di quello nuovo.
export default {
  fetch(richiesta) {
    const { pathname, search } = new URL(richiesta.url);
    return Response.redirect(`https://knowledge-map.davidebergamin.workers.dev${pathname}${search}`, 301);
  },
};
