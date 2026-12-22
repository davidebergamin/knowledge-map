# Universal Teacher

Il cervello di studio di Davide: un albero della conoscenza (per ora informatica, poi matematica e fisica) che cresce un nodo alla volta. Obiettivo: cultura ampia, e profondità solo dove lo incuriosisce. Ritmo: un'ora al giorno.

Il sito è una **mappa**: mostra tutti gli argomenti, l'ordine consigliato e i collegamenti tra rami lontani, così chi arriva in una disciplina nuova vede quanto è grande e dove può andare. Ogni argomento ha una scheda breve; la spiegazione la fa Claude al momento, a domande (`/studia`, o il prompt copiato dalla scheda in qualsiasi chat). Le lezioni scritte sono poche: solo dove una simulazione fa vedere qualcosa che una chat non mostra. Il sito è pubblico e mostra anche lo stato di ogni nodo e le spiegazioni scritte da Davide.

Per ora si prova con l'informatica; matematica e fisica arrivano dopo, quando la mappa di informatica funziona. È uno strumento per Davide, che magari un giorno condivide.

La mappa è un arcipelago in pixel art: ogni ramo è un'isola con il suo paesaggio, ogni argomento un luogo. Scegliendo un argomento si accende la strada per arrivarci, tappa per tappa. Un argomento completato accende la sua lanterna. Tutto quello che si vede sulla mappa deve aiutare a orientarsi: la decorazione sta attorno, mai sopra i nomi e i sentieri.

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
| `src/lib/albero-core.mjs` | Stati, XP, livelli, intervalli di ripasso | |
| `src/lib/mondo.mjs` | La geografia della mappa: posizione delle isole (una per ramo) e posto di ogni argomento sulla griglia dell'isola | |
| `src/lib/disegno.ts` | Il pittore in pixel: mare, isole, piante, monumenti, animazioni. Tutto codice, nessuna immagine | |
| `src/lib/icone.ts` | L'icona 9×9 di ogni argomento | |

### Frontmatter di un nodo

```yaml
titolo: "La CPU"
ramo: macchina            # macchina | linguaggi | algoritmi | teoria | sistema | reti | dati | vetta
prerequisiti: [memoria-circuiti, aritmetica-binaria]   # id della stessa materia, o "materia/id"
gancio: "Cosa fa davvero un processore miliardi di volte al secondo?"
sintesi: "La CPU ripete sempre lo stesso ciclo: …"   # cos'è, in 1-2 frasi
perche: "Ogni programma che scrivi … alla fine diventa questo ciclo."   # perché conta, dove lo si incontra
ponti: [interrupt]   # collegamenti che NON sono prerequisiti: idee in comune tra rami lontani (anche "materia/id")
fonti:               # solo fonti che esistono davvero; gli URL vanno aperti prima di scriverli
  - {"titolo": "Nand2Tetris", "url": "https://www.nand2tetris.org/", "nota": "facoltativa"}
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
(facoltativa, scritta da Claude con /lezione: domande <Prova>, simulazioni, «Da portare via»)

## Come lo spiego io
(testo di Davide)

## Domande aperte
(cose che vuole approfondire: candidate per nodi nuovi)

## Fonti
(libri, video, articoli da cui ha studiato)
```

Il corpo può essere vuoto: la scheda nel frontmatter basta per la mappa e per studiare con Claude.

### La scheda e i ponti

La scheda è corta di proposito: orienta, non spiega. `sintesi` dice cos'è senza svelare la risposta al gancio; `perche` lo lega a cose concrete (il lavoro di Davide su siti, Node, Postgres, quando c'entra). I `ponti` sono la parte più preziosa della mappa: due argomenti di rami diversi che usano la stessa idea (hash per tabelle e per Git, XOR nelle porte e nella cifratura). Ogni ponte va pensato e verificato: un collegamento sbagliato orienta male. Il build fallisce se un ponte non esiste o se è già un prerequisito.

### La lezione sul sito (facoltativa)

Solo per gli argomenti dove serve una simulazione. Davide la legge sul sito; poi in chat spiega, viene interrogato e scrive la sua versione. La lezione segue la regola sopra anche se è scritta: **non spiega per primo**. Ogni passo apre con una domanda dentro `<Prova domanda="…" indizio="…">risposta</Prova>` (componente in `src/components/lezione/`): Davide scrive un'ipotesi, poi apre indizio e risposta. Poche frasi di testo tra una domanda e l'altra, esempi concreti, una simulazione quando aiuta a vedere (`src/components/simulazioni/`, stile `.macchina`). Ogni numero, codice o comando nella lezione va provato davvero prima di scriverlo. Qualità prima della quantità: una lezione alla volta, quando Davide la chiede.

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
| `/lezione <nodo>` | Claude scrive una lezione con simulazione, solo dove serve davvero |

Ogni comando, prima di tutto: `npm run stato` per sapere data di oggi, nodi in corso, disponibili e da ripassare. Alla fine di ogni sessione: una riga nel diario di oggi (`studio/diario/AAAA-MM-GG.md`, crea il file se manca) e un commit `studio(<nodo>): <cosa è successo>`.

## Far crescere l'albero

Un nodo nuovo nasce da una domanda aperta o da una curiosità di Davide. Si aggiunge un file con frontmatter completo (scheda compresa), prerequisiti veri (cosa serve sapere prima) e, se ci sono, ponti verso altri rami. Poi si disegna la sua icona 9×9 in `icone.ts` (senza, si usa quella del ramo) e gli si dà un posto in `mondo.mjs` (senza, va nella prima casella libera dell'isola; se non c'è posto il build fallisce e la griglia va allargata). Scegli il posto in modo che i sentieri non si incrocino e non copra il monumento.

Una materia nuova è una cartella nuova in `albero/`. Se serve un ramo nuovo, va aggiunto a `RAMI` in `albero-core.mjs` con un colore che si distingua dagli altri, più un'isola in `mondo.mjs` e un bioma con il suo monumento in `disegno.ts`. Dopo ogni modifica all'albero: `npm run build`, che fallisce se un prerequisito o un ponte non esiste, se manca la scheda o se c'è un ciclo.

## Sviluppo e pubblicazione

- Locale: `portless teacher npx astro dev` → http://teacher.localhost
- Prova: `npm run build` (valida l'albero e genera `dist/`).
- Pubblicazione: Cloudflare Workers con asset statici, `npm run deploy`. Pubblica solo se Davide lo chiede.
- Astro 7: prima di usare un'API nuova controlla in `node_modules/astro`, non a memoria.
