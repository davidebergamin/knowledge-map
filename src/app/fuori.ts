// I conti fuori dalla pagina, che intanto continua a muoversi.
import { prepara, type Carattere, type Lettera } from './calcola';
import { carica } from './carattere';

const qui = self as unknown as { postMessage(m: unknown): void; onmessage: (e: MessageEvent<Carattere | Lettera>) => void };
qui.onmessage = async ({ data }) => qui.postMessage('X' in data ? prepara(data.X, data.m) : await carica(data));
