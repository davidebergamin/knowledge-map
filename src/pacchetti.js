// In quale pacchetto sta la pagina di una persona: lo usano il Worker e strumenti/pacchetti.mjs.
export const PACCHETTI = 1000;
export const pacchetto = (nome) => {
  let n = 0;
  for (const c of nome) n = (n * 31 + c.codePointAt(0)) % 1_000_003;
  return n % PACCHETTI;
};
