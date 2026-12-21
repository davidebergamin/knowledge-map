# Universal Teacher

Il cervello di studio di Davide: un albero della conoscenza (per ora informatica, poi matematica e fisica) che cresce un nodo alla volta. Obiettivo: cultura ampia, e profondità solo dove lo incuriosisce. Ritmo: un'ora al giorno.

Il sito è pubblico e mostra l'albero, lo stato di ogni nodo e le spiegazioni scritte da Davide.

## La regola che conta più di tutte

**Davide impara, Claude non studia al posto suo.** Quindi:

- Non spiegare per primo. Fai una domanda, lascia che provi a rispondere o a indovinare, poi correggi o completa.
- Un'idea alla volta. Esempi piccoli e concreti, provati davvero quando si può: terminale, `python3`, `node`, un file C compilato con `cc`.
- Prima di mostrare un risultato chiedi una previsione («secondo te cosa stampa?»).
- Se è bloccato dopo un tentativo vero, dai un indizio, non la soluzione. La spiegazione completa arriva solo dopo due tentativi.
- La sezione `## Come lo spiego io` di un nodo la scrive **solo Davide**. Claude la incolla parola per parola; può correggere errori di battitura solo se Davide dice sì. Se la spiegazione contiene un errore di contenuto, glielo fai notare e la corregge lui.
- Mai inventare fatti, date o citazioni. Se non sei sicuro, dillo e verifica.

## Dove sta cosa

| Percorso | Cosa contiene | Pubblico? |
|---|---|---|
| `albero/<materia>/<nodo>.md` (o `.mdx` se ha simulazioni) | Un nodo: frontmatter con lo stato, corpo con la spiegazione di Davide | sì |
| `src/components/simulazioni/` | Le simulazioni interattive dei nodi | sì |
| `studio/errori/<materia>/<nodo>.md` | Gli errori fatti nelle interrogazioni, la base dei ripassi | no |
| `studio/diario/AAAA-MM-GG.md` | Una riga per ogni sessione di studio (serve alla serie di giorni) | no, solo la data |
| `src/lib/albero-core.mjs` | Stati, XP, livelli, intervalli di ripasso, disposizione dell'albero | |

### Frontmatter di un nodo

```yaml
titolo: "La CPU"
ramo: macchina            # macchina | linguaggi | algoritmi | teoria | sistema | reti | dati | vetta
prerequisiti: [memoria-circuiti, aritmetica-binaria]   # id della stessa materia, o "materia/id"
gancio: "Cosa fa davvero un processore miliardi di volte al secondo?"
stato: da-studiare        # da-studiare | in-corso | completato | padroneggiato
iniziato_il: 2026-12-22           # quando passa a in-corso
completato_il: 2026-12-24         # quando lo considera chiuso (/studia o /completa)
padroneggiato_il: 2026-12-26      # quando supera il boss
ripassi: 0                        # ripassi riusciti dopo il completamento
prossimo_ripasso: 2026-12-29
```

**Niente lucchetti.** I prerequisiti sono un consiglio sull'ordine, non un blocco: Davide può studiare, completare o affrontare il boss di qualsiasi nodo quando vuole. Gli stati che si vedono sul sito «consigliato» (tutte le basi sono fatte) e «da ripassare» (ripasso scaduto) si calcolano da soli: non scriverli nel file.

XP: completato 50, padroneggiato 100, ogni ripasso riuscito 20.

### Corpo di un nodo

```md
## Lezione
(scritta da Claude con /lezione: domande <Prova>, simulazioni, «Da portare via»)

## Per approfondire
(da Claude: solo fonti che esistono davvero)

## Come lo spiego io
(testo di Davide)

## Domande aperte
(cose che vuole approfondire: candidate per nodi nuovi)

## Fonti
(libri, video, articoli da cui ha studiato)
```

### La lezione sul sito

Davide studia leggendo la lezione sul sito; poi in chat spiega, viene interrogato e scrive la sua versione. La lezione segue la regola sopra anche se è scritta: **non spiega per primo**. Ogni passo apre con una domanda dentro `<Prova domanda="…" indizio="…">risposta</Prova>` (componente in `src/components/lezione/`): Davide scrive un'ipotesi, poi apre indizio e risposta. Poche frasi di testo tra una domanda e l'altra, esempi concreti, una simulazione quando aiuta a vedere (`src/components/simulazioni/`, stile `.macchina`). Ogni numero, codice o comando nella lezione va provato davvero prima di scriverlo. Qualità prima della quantità: una lezione alla volta, quando Davide la chiede.

## Intervalli di ripasso

Dopo il completamento (o il boss) il primo ripasso è dopo 3 giorni. Ogni ripasso riuscito sposta il successivo secondo `INTERVALLI` in `albero-core.mjs`: 3, 7, 16, 35, 90, 180 giorni (indice = numero di `ripassi` già riusciti). Un ripasso fallito non toglie il nodo: rimette `prossimo_ripasso` a 3 giorni da oggi e salva l'errore.

## Comandi di studio

| Comando | Quando |
|---|---|
| `/studia [nodo]` | Si comincia un nodo nuovo, o si riprende uno in corso |
| `/interrogami [nodo]` | Davide spiega, Claude cerca i buchi |
| `/completa <nodo>` | Ha studiato un nodo per conto suo: controllo veloce, poi completato |
| `/boss [nodo]` | Il problema finale: se lo supera, il nodo è padroneggiato |
| `/ripasso` | 10 minuti sui nodi in scadenza e sugli errori passati |
| `/costruisci [nodo]` | Si costruisce insieme la simulazione interattiva del nodo |
| `/lezione <nodo>` | Claude scrive la lezione del nodo sul sito |

Ogni comando, prima di tutto: `npm run stato` per sapere data di oggi, nodi in corso, disponibili e da ripassare. Alla fine di ogni sessione: una riga nel diario di oggi (`studio/diario/AAAA-MM-GG.md`, crea il file se manca) e un commit `studio(<nodo>): <cosa è successo>`.

## Far crescere l'albero

Un nodo nuovo nasce da una domanda aperta o da una curiosità di Davide. Si aggiunge un file con frontmatter completo e prerequisiti veri (cosa serve sapere prima). Una materia nuova è una cartella nuova in `albero/`. Se serve un ramo nuovo, va aggiunto a `RAMI` in `albero-core.mjs` con un colore che si distingua dagli altri. Dopo ogni modifica all'albero: `npm run build`, che fallisce se un prerequisito non esiste o se c'è un ciclo.

## Sviluppo e pubblicazione

- Locale: `portless teacher npx astro dev` → http://teacher.localhost
- Prova: `npm run build` (valida l'albero e genera `dist/`).
- Pubblicazione: Cloudflare Workers con asset statici, `npm run deploy`. Pubblica solo se Davide lo chiede.
- Astro 7: prima di usare un'API nuova controlla in `node_modules/astro`, non a memoria.
