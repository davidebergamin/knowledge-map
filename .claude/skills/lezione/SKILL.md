---
name: lezione
description: Scrive la lezione di un nodo di Universal Teacher sul sito - una lezione a domande (prevedi, indizio, risposta), con simulazione se serve, fatti verificati. Usare quando Davide scrive /lezione, «scrivi la lezione di…», «genera le prossime lezioni». Le lezioni sono facoltative: la spiegazione di solito la fa Claude con /studia; una lezione scritta serve dove una simulazione fa vedere qualcosa che la chat non mostra.
---

# /lezione <nodo>

Prima di cominciare chiediti se questo argomento ha bisogno di una lezione scritta: serve quando una simulazione fa vedere qualcosa (un circuito, un algoritmo che gira, un protocollo). Altrimenti dillo a Davide e proponi `/studia`. Una lezione per volta. Qualità prima della quantità: se Davide ne chiede tante insieme, falle una dopo l'altra e controlla ognuna prima di passare alla successiva.

## 1. Prepara

1. `npm run stato`, poi apri il nodo (`albero/<materia>/<nodo>.md` o `.mdx`) e i suoi prerequisiti.
2. Leggi una lezione già fatta come modello di tono e lunghezza: `albero/informatica/bit.mdx` e `aritmetica-binaria.mdx`.
3. Se il file è `.md`, rinominalo in `.mdx` (`git mv`): servono gli import dei componenti.

## 2. Scrivi

Struttura, sotto il frontmatter:

```mdx
import Prova from '../../src/components/lezione/Prova.astro';

## Lezione

(2-4 frasi: da dove si parte, collegato alla lezione precedente)

### (passo)

<Prova domanda="…" indizio="…">
(risposta: prima il risultato, poi il perché, in 2-6 frasi)
</Prova>

### Da portare via

- (3-4 punti)
```

Le fonti non vanno nel corpo: stanno in `fonti` nel frontmatter (con `nota` facoltativa), e il sito le mostra sotto «Da dove studiarlo».

Regole:
- 5-8 `<Prova>` per lezione, a passi piccoli. Ogni concetto nuovo arriva come domanda, non come spiegazione.
- Le domande chiedono previsioni, conti a mano, «perché secondo te…». L'indizio sblocca senza dare la risposta.
- Testo tra le domande: al massimo 3-4 frasi di fila.
- Un collegamento al lavoro vero di Davide (JavaScript, Node, Postgres, siti) quando c'entra davvero.
- Almeno una cosa da provare nel terminale, se il nodo lo permette.
- Una simulazione solo se fa vedere qualcosa che il testo non mostra. Se serve nuova, va in `src/components/simulazioni/`, con la classe `.macchina` e i `.tasto` / `.lampada` di `globale.css`.
- MDX: niente `{` o `<` nel testo normale; dentro gli attributi `domanda` e `indizio` niente virgolette doppie (usa « »). Il codice nelle domande va tra apici inversi.
- Non toccare `## Come lo spiego io`, `## Domande aperte`, `## Fonti`: sono di Davide.

## 3. Verifica

1. Ogni numero, byte, comando e output citato: provalo davvero (`python3`, `node`, `printf … | xxd`) prima di lasciarlo nel testo.
2. `npm run build > /tmp/build.log 2>&1; echo EXIT=$?`: deve essere 0.
3. Apri la pagina su http://teacher.localhost, apri un paio di risposte, usa la simulazione, guarda la console.
4. Commit: `lezione(<nodo>): lezione sul sito`. Pubblica con `npm run deploy` solo se Davide lo chiede.
