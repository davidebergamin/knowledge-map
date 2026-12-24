# La mappa della conoscenza umana

(Il repository e il Worker si chiamano `knowledge-map`; la cartella sul Mac è ancora `universal-teacher`. Il vecchio indirizzo `universal-teacher.davidebergamin.workers.dev` rimanda al nuovo con il Worker in `redirect/`.)

## Goal

**Fare la mappa più completa, precisa e chiara di tutto quello che gli esseri umani sanno.** Chi apre il sito capisce in pochi secondi com'è fatto il sapere, quali discipline esistono e cosa c'è dentro ognuna. Oggi una cosa così manca.

Il sito è **solo la mappa**. Mostra com'è fatta una materia («Cosa contiene»), e in che ordine si impara, con i prerequisiti («Dalle basi all'avanzato»). Niente linea del tempo e niente persone (tolte da Davide il 23 dicembre 2026), niente lezioni, schede, progressi, punti, lucchetti, account: per imparare ci sono i libri, internet e le AI. Prima di aggiungere qualsiasi cosa: rende la mappa più completa, più precisa o più chiara? Se no, non si aggiunge.

## Regole

- **Tutti i nomi stanno dentro il disegno**, in ogni vista (Davide, 23 dicembre 2026): da lontano si leggono materie, argomenti e rami; i concetti sono piccoli ma ci sono, e si leggono avvicinandosi. Mai schede, riquadri o liste con i puntini: un nome o è un ramo del disegno o non c'è.
- **Ogni voce si può sempre scegliere**, anche da lontano (Davide, 24 dicembre 2026): si prende il nome più vicino al cursore e lo si evidenzia.
- **Fermandosi su una voce esce l'anteprima** (Davide, 24 dicembre 2026): foto e poche righe da Wikipedia, chieste al momento. È l'unico riquadro ammesso; sparisce appena ci si muove. Con il dito esce toccando il nome, e da lì si apre la pagina.
- **Si passa da una sezione all'altra con un movimento solo**, semplice, naturale e rilassante (Davide, 24 dicembre 2026): quello che si tocca cresce, va al centro e il suo mondo gli si apre intorno; tornando indietro rientra al suo posto. Mai una pagina che si ricarica di colpo.
- **Quello che si apre sta al centro**, in un cerchio, e tutto quello che contiene gli sta sparso intorno, fino all'ultimo concetto. Mai in due colonne.
- **Più colori in ogni disegno**: ogni ramo di quello che sta al centro ha il suo, in tutte e due le viste. Mai una materia tutta di un colore.
- **In alto si legge quante cose ci sono**: aree, materie, argomenti e concetti di quello che sta al centro, contati una volta sola.
- **Toccare un argomento lo apre**, al centro, con tutte le sue diramazioni: anche da «Dalle basi all'avanzato» (Davide, 23 dicembre 2026). Tornando indietro si ritrova la vista da cui si veniva; cambiando vista si resta sullo stesso argomento.
- **Si sa sempre su che ramo si è**: il percorso sta in testata, accanto al simbolo. Niente barra in basso, mappina o pulsanti di zoom (tolti da Davide il 23 dicembre 2026: ripetevano quello che si vede già).
- **Due disegni, non di più, sullo stesso piano libero**: mai righe, colonne o fasce. La mappa a raggiera, e «Dalle basi all'avanzato»: la materia al centro, intorno le basi, poi l'intermedio, fuori l'avanzato (mai le scuole), con ogni argomento aperto per intero e un filo da quello che gli serve. Il nome di una vista dice che cosa si vede.
- **Sul telefono c'è la stessa mappa**, non un elenco: un lato solo, si scorre con un dito e ci si avvicina con due (al computer con la rotella, e si trascina). Toccare un nome lo apre subito, sempre: mai due tocchi per entrare. Quello che si apre si vede intero, non già ingrandito.
- **Aree con nomi di materie** («Biologia», non «Vita»). Vale anche per i rami: niente nomi vaghi come «Temi» o «Oggi».
- **Italiano e inglese**: l'inglese sta sotto `/en/`, con gli indirizzi in inglese (Davide, 24 dicembre 2026). I contenuti si scrivono in inglese (Davide, 24 dicembre 2026: nel repository cartelle, file e contenuti sono in inglese); nomi italiani e voci di Wikipedia stanno in `data/names/`. Gli indirizzi del sito vengono dai nomi, ognuno nella sua lingua: cambiare un nome chiede un rimando in `public/_redirects`, in tutte e due.
- **Ogni punto ha la sua voce di Wikipedia**: i concetti la aprono con un clic, gli argomenti hanno il link accanto al titolo. Se manca nella lingua della pagina si apre l'altra.
- **Design minimalista e moderno**: fondo bianco, un solo carattere (Gabarito), il colore dice a quale ramo appartiene una cosa. Niente decorazioni.
- **Precisione**: nomi italiani in uso, ogni voce nel posto giusto. Nel dubbio si verifica su una fonte, non si inventa.
- **Tutto il sapere**, non solo quello accademico: anche arti, mestieri e vita pratica. E non solo quello europeo.

## Dove sta cosa

| Percorso | Cosa contiene |
|---|---|
| `map/NN-area.md` | I contenuti: un file per area, l'ordine dei file è l'ordine sulla mappa |
| `map/topics/<subject>.md` | Il terzo livello: cosa c'è dentro ogni argomento. Ci sono tutte le 93 discipline |
| `map/paths/<subject>.md` | I prerequisiti di ogni argomento, divisi in Basic, Intermediate e Advanced. Ci sono per 33 discipline: dove l'ordine non è obbligato (storia, arti, mestieri) il percorso non si fa |
| `data/names/<subject>.tsv` | Per ogni nome inglese: nome italiano e voci di Wikipedia, da `tools/names.mjs`; «ok» in fondo vuol dire rivista |
| `data/vital-articles.json` | 32.495 voci: le essenziali di Wikipedia (livello 5, senza biografie, città e paesi), con cui si misura cosa manca |
| `data/excluded.tsv` | Le voci essenziali che non hanno un nome sulla mappa, ognuna con il motivo |
| `src/lib/mappa.ts` | Legge i file e li controlla: un errore ferma il build con file e riga |
| `src/lib/lingua.ts` | Le due lingue: testi del sito, indirizzi, link a Wikipedia |
| `data/icons.json` | Icone (Phosphor) di aree, materie e pulsanti |
| `src/lib/dati.ts` | I dati che il browser scarica: `/albero.json` e `/<disciplina>/albero.json` |
| `src/lib/percorso.ts` | Legge i percorsi e li controlla |
| `src/worker.js`, `src/pages/old-addresses.json.ts` | Rimandano gli indirizzi inglesi di prima del 24 dicembre 2026, che erano in italiano. Il Worker risponde solo dove non c'è un file |
| `src/app/main.ts` | Indirizzi, testata, tastiera. Dopo la prima pagina non se ne caricano altre: si scaricano solo i dati |
| `src/app/passaggio.ts` | L'animazione da un disegno all'altro |
| `src/app/anteprima.ts` | L'anteprima di una voce, dall'API pubblica di Wikipedia (`page/summary`) |
| `src/app/conti.ts`, `calcola.ts`, `fuori.ts` | I conti dei disegni in un worker, preparati prima che servano: così le animazioni non si fermano. Se il worker non parte si fanno nella pagina |
| `tools/layouts.mjs` | Lo chiama il build: trova dove va ogni nome per 15 formati di schermo e lo scrive in `pose-*.json` e `strada-*.json`, così una materia si apre in 0,3 secondi invece di 3. Tiene il già fatto in `node_modules/.cache/pose`: cambiare `posa.ts`, `cammino.ts`, `calcola.ts`, `misure.ts`, `nodi.ts` o i testi di `lingua.ts` rifà tutto (circa mezz'ora), cambiare i nomi di una materia rifà solo quella |
| `src/app/misure.ts` | Quanto sono larghi i nomi. Usato anche dal worker: niente che dipenda dalla pagina |
| `src/app/mondo.ts` | La carta su cui stanno tutti i disegni: zoom, trascinamento, volo su un argomento, scorrimento di quelli lunghi |
| `src/app/posa.ts` | Dove sta ogni nome nella mappa a raggiera: solo conti, niente pagina. Nessun nome ne tocca un altro |
| `src/app/raggiera.ts` | Disegna la mappa a raggiera. Centro, rami e argomenti sono elementi della pagina; concetti e fili sono dipinti, e un nome dipinto diventa un elemento quando ci si passa sopra |
| `src/app/forme.ts`, `tela.ts` | Fibre, Atlante e Metropolitana: i conti e il disegno |
| `src/app/strati.ts` | Le tele dei disegni dipinti: mentre ci si muove si sposta l'immagine pronta, quella nitida arriva appena ci si ferma |
| `src/app/pittori.ts`, `pennello.ts` | Come si dipinge ogni disegno, e il worker che lo fa fuori dalla pagina |
| `src/lib/grafo.ts` | Il grafo: come si toccano le materie. Un'idea in comune è una voce di Wikipedia che sta in argomenti diversi. Sceglie i fili da disegnare (i tre più forti di ogni materia) e le idee che li spiegano |
| `src/app/grafo-dati.ts` | Cosa mostra il grafo per ogni indirizzo: tutto, un'area, le idee comuni, una materia, un argomento, due materie (`#/materia+materia`), un'idea |
| `src/app/grafo-posti.ts` | Dove sta ogni nome del grafo, in 2D e in 3D: solo conti, fatti nel browser. In 2D nessun nome ne tocca un altro |
| `src/app/grafo.ts` | Disegna il grafo e segue mouse e dita |
| `src/app/nodi.ts` | Dai dati ai nodi: colori dei rami, conteggi |
| `src/app/cammino.ts` | Dove sta ogni argomento in «Dalle basi all'avanzato», e che strada fa ogni filo: solo conti. I fili dritti dove c'è posto, gli altri passano negli spazi liberi |
| `src/app/strada.ts` | Disegna «Dalle basi all'avanzato»; passando su un argomento si accende quello che gli serve |
| `README.md`, `docs/` | La presentazione su GitHub, in inglese, con le immagini. I numeri vanno aggiornati quando cambia la mappa |
| `LICENSE`, `LICENSE-CONTENT`, `data/icons.LICENSE` | Codice MIT; contenuti (`map/`, `data/`) CC BY-SA 4.0; icone Phosphor MIT |
| `public/cover-it.png`, `cover-en.png` | La copertina quando si condivide un link: la mappa generale fotografata a 1200×630 (doppia densità) senza i pulsanti della testata. Va rifatta quando cambiano le aree o i numeri |
| `public/_redirects` | I vecchi indirizzi: persone, linea del tempo, argomenti divisi o spostati. Se un argomento cambia nome, il rimando va qui |
| `src/components/Disciplina.astro`, `src/components/Elenco.astro` | Le pagine: gli stessi contenuti in parole, per i motori di ricerca e per chi non ha JavaScript |
| `src/components/Cerca.astro` | La ricerca (tasto `/`), sull'indice `indice.json` |

### Formato dei contenuti

```md
# Area

## Subject
Branch: topic, topic, topic
```

Dettagli, stessa forma un gradino sotto:

```md
# Subject

## Topic
Branch: concept, concept
```

- Un argomento ha 3-7 rami di 3-8 concetti.
- Una disciplina ha 5-9 rami, un ramo 3-9 argomenti. Oltre i 55 argomenti per disciplina i nomi diventano troppo piccoli: meglio dividere la disciplina.
- Nomi brevi. Un nome con una virgola va tra virgolette doppie. Lo stesso argomento può stare in discipline diverse, non due volte nella stessa.
- Dove c'è un ordine naturale (tempo, dal semplice al complesso) gli argomenti lo seguono.
- Le discipline sono 93: aggiungerne altre rimpicciolisce la vista generale. Prima si valuta se è un ramo di una che c'è già.

Percorsi, in `map/paths/<subject>.md`:

```md
# Subject

## Intermediate
Topic: requirement, requirement, Other subject/Topic
```

- Un prerequisito è una cosa **senza cui non si può cominciare** l'argomento, non una cosa utile o simile. Dove l'ordine non è obbligato non si inventa.
- Si scrivono solo quelli diretti: il build si ferma se uno è già compreso in un altro, se c'è un giro a vuoto, se manca un argomento o se un prerequisito sta in un livello successivo.
- I livelli sono sempre tre, con questi nomi: Basic («Base», si capisce partendo da zero o quasi), Intermediate («Intermedio», servono le basi), Advanced («Avanzato», serve l'intermedio).

### Aggiungere il dettaglio di una disciplina

1. Scrivere `map/topics/<subject>.md` con tutti i suoi argomenti.
2. `node tools/check.mjs map/topics/<subject>.md` trova argomenti mancanti, doppioni e rami fuori misura.
3. `node tools/coverage.mjs <parola inglese della sezione>`: ogni voce che manca o entra nella mappa o va in `data/excluded.tsv` con un motivo (i motivi sono in testa allo script).
4. `node tools/names.mjs` per nomi italiani e voci di Wikipedia. Vanno rivisti tutti, non solo i «?»: un titolo uguale può essere un'altra cosa («Campo»). Le correzioni si applicano con `node tools/names.mjs corrections.tsv`, che controlla che le voci esistano.
5. Un'icona in `data/icons.json` se la disciplina è nuova.
6. `npm run build` e misura delle sovrapposizioni.

## Sviluppo e pubblicazione

- Locale: `portless teacher npx astro dev` → http://teacher.localhost
- Prova: `npm run build` e, per i tipi, `npx -y -p typescript@5.9 tsc --noEmit -p .` (il semplice `npx tsc` scarica un pacchetto finto). Dopo modifiche a disegno o contenuti, controllare a 1440, 1280 e 390 px che i nomi non si sovrappongano.
- Pubblicazione: ogni versione nuova va online senza chiedere (deciso da Davide il 23 dicembre 2026): commit, push, `npm run deploy` (Cloudflare Workers: file, più `src/worker.js` per i rimandi), controllo dal vivo.
- La versione precedente (mappa in pixel art con lezioni e progressi) è in git, fino al commit `8d7f124`; persone e linea del tempo fino a `d189b03`.
