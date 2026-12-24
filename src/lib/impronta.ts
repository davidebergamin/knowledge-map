/** Un numero che cambia se cambia il testo: dice se le posizioni già trovate sono proprio di quei dati. */
export const impronta = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
