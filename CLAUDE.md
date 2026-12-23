# La mappa della conoscenza umana

(Il repository e il Worker si chiamano ancora `universal-teacher`.)

## Goal

**Fare la mappa più completa, precisa e chiara di tutto quello che gli esseri umani sanno.** Chi apre il sito capisce in pochi secondi com'è fatto il sapere, quali discipline esistono e cosa c'è dentro ognuna. Oggi una cosa così manca.

Il sito è **solo la mappa**. Mostra com'è fatta una materia («Cosa contiene»), da dove si comincia, con i prerequisiti («Da dove inizio»), e quando sono nate le cose («Nel tempo»). Niente lezioni, schede, progressi, punti, lucchetti, account: per imparare ci sono i libri, internet e le AI. Prima di aggiungere qualsiasi cosa: rende la mappa più completa, più precisa o più chiara? Se no, non si aggiunge.

## Regole

- **Tutti i nomi stanno dentro il disegno**, in ogni vista (Davide, 23 dicembre 2026): da lontano si leggono materie, argomenti e rami; i concetti sono piccoli ma ci sono, e si leggono avvicinandosi. Mai schede, riquadri o liste con i puntini: un nome o è un ramo del disegno o non c'è.
- **Quello che si apre sta al centro**, in un cerchio, e tutto quello che contiene gli sta sparso intorno, fino all'ultimo concetto. Mai in due colonne.
- **Più colori in ogni disegno**: ogni ramo di quello che sta al centro ha il suo, in tutte e tre le viste. Mai una materia tutta di un colore.
- **In alto si legge quante cose ci sono**: aree, materie, argomenti, concetti e persone di quello che sta al centro, contati una volta sola.
- **Non ci si perde scorrendo**: in «Nel tempo» gli anni e il nome del ramo restano fermi in alto.
- **Non si viene mai buttati fuori da una vista.** Cliccare un argomento ci porta sopra, nella stessa vista. Cambiando vista si resta sullo stesso argomento.
- **Si sa sempre su che ramo si è**: il percorso sta in testata, accanto al simbolo. Niente barra in basso, mappina o pulsanti di zoom (tolti da Davide il 23 dicembre 2026: ripetevano quello che si vede già).
- **Tre disegni, non di più.** La mappa a raggiera (vista generale, materie, persone); la strada, tre fasce dall'alto in basso (Base, Intermedio, Avanzato; mai le scuole, tolte da Davide il 23 dicembre 2026), con ogni argomento e i suoi rami a ventaglio; la linea del tempo, lunga e da scorrere: un blocco colorato per ramo e, per ogni argomento, la barra del periodo e una striscia per ramo minore con i suoi concetti. I rami minori non hanno date proprie: vale il periodo dell'argomento, non si inventano.
- **Sul telefono c'è la stessa mappa**, non un elenco: un lato solo, si scorre con un dito e ci si avvicina con due (al computer con la rotella, e si trascina). Toccare un nome lo apre subito, sempre: mai due tocchi per entrare.
- **Aree con nomi di materie** («Biologia», non «Vita»). Vale anche per i rami: niente nomi vaghi come «Temi» o «Oggi».
- **Italiano e inglese, gli stessi indirizzi**: l'inglese sta sotto `/en/`. I contenuti si scrivono in italiano; nomi inglesi e voci di Wikipedia stanno in `dati/voci/`.
- **Ogni punto ha la sua voce di Wikipedia**: i concetti la aprono direttamente, argomenti e persone hanno il link sotto il titolo. Se manca nella lingua della pagina si apre l'altra.
- **Le persone sono in grigio** e si scrivono solo dentro gli argomenti: pagine e legami tra persone si calcolano da soli.
- **Design minimalista e moderno**: fondo bianco, un solo carattere (Gabarito), il colore dice a quale ramo appartiene una cosa. Niente decorazioni.
- **Precisione**: nomi italiani in uso, ogni voce nel posto giusto. Nel dubbio si verifica su una fonte, non si inventa.
- **Tutto il sapere**, non solo quello accademico: anche arti, mestieri e vita pratica. E non solo quello europeo.

## Dove sta cosa

| Percorso | Cosa contiene |
|---|---|
| `mappa/NN-area.md` | I contenuti: un file per area, l'ordine dei file è l'ordine sulla mappa |
| `mappa/dettagli/<disciplina>.md` | Il terzo livello: cosa c'è dentro ogni argomento e le persone. Ci sono tutte le 93 discipline |
| `mappa/percorsi/<disciplina>.md` | I prerequisiti di ogni argomento, divisi in Base, Intermedio e Avanzato. Ci sono per 33 discipline: dove l'ordine non è obbligato (storia, arti, mestieri) il percorso non si fa |
| `dati/persone.json` | Date e descrizioni da Wikidata, scritte da `strumenti/persone.mjs`; le correzioni a mano restano |
| `dati/voci/<disciplina>.tsv` | Per ogni nome: nome inglese e voci di Wikipedia, da `strumenti/voci.mjs`; «ok» in fondo vuol dire rivista |
| `dati/persone-inglese.json` | Nome, descrizione inglese e voci delle persone, da `strumenti/persone-inglese.mjs` |
| `dati/voci.json` | Titolo della voce inglese per le persone senza voce italiana, con un altro nome o con omonimi; oppure l'id Wikidata («Q…») se la voce manca |
| `dati/essenziali.json` | 7.678 voci: le essenziali di Wikipedia (livello 4 senza biografie, città e paesi; livello 5 per Fisica), con cui si misura cosa manca |
| `src/lib/mappa.ts` | Legge i file e li controlla: un errore ferma il build con file e riga |
| `src/lib/lingua.ts` | Le due lingue: testi del sito, indirizzi, link a Wikipedia |
| `dati/date.json` | Inizio e fine degli argomenti di storia e arte, verificati su Wikipedia (9999 = ancora in corso). Per le altre materie le date si stimano dagli anni di lavoro delle persone |
| `dati/icone.json` | Icone (Phosphor) di aree, materie e pulsanti |
| `src/lib/dati.ts` | I dati che il browser scarica: `/albero.json` e `/<disciplina>/albero.json` |
| `src/lib/percorso.ts` | Legge i percorsi e li controlla |
| `src/app/main.ts` | Indirizzi, testata, passaggio da una vista all'altra, tastiera |
| `src/app/mondo.ts` | La carta su cui stanno tutti i disegni: zoom, trascinamento, volo su un argomento, scorrimento di quelli lunghi |
| `src/app/posa.ts` | Dove sta ogni nome nella mappa a raggiera: solo conti, niente pagina. Nessun nome ne tocca un altro |
| `src/app/raggiera.ts` | Disegna la mappa a raggiera e la anima quando cambia il centro |
| `src/app/nodi.ts` | Dai dati ai nodi: colori dei rami, conteggi |
| `src/app/strada.ts`, `src/app/tempo.ts` | «Da dove inizio» e «Nel tempo» |
| `src/components/Disciplina.astro`, `src/components/Elenco.astro` | Le pagine: gli stessi contenuti in parole, per i motori di ricerca e per chi non ha JavaScript |
| `src/worker.js`, `src/pacchetti.js`, `strumenti/pacchetti.mjs` | Le pagine delle persone (27.000) superano i 20.000 file del piano gratuito di Cloudflare: dopo il build si raggruppano in pacchetti e il Worker le apre agli stessi indirizzi |
| `src/components/Cerca.astro` | La ricerca (tasto `/`), sull'indice `indice.json` |

### Formato dei contenuti

```md
# Area

## Disciplina
Ramo: argomento, argomento, argomento
```

Dettagli, stessa forma un gradino sotto:

```md
# Disciplina

## Argomento
Ramo: concetto, concetto
Persone: Nome Cognome, Nome Cognome
```

- Un argomento ha 3-7 rami di 3-8 concetti e 3-12 persone, in ordine di tempo.
- Il nome di una persona è il titolo della sua voce su Wikipedia in italiano o in inglese; se è diverso o ha omonimi, il titolo inglese va in `dati/voci.json`.
- Una disciplina ha 5-9 rami, un ramo 3-9 argomenti. Oltre i 55 argomenti per disciplina i nomi diventano troppo piccoli: meglio dividere la disciplina.
- Niente virgole nei nomi; nomi brevi. Lo stesso argomento può stare in discipline diverse, non due volte nella stessa.
- Dove c'è un ordine naturale (tempo, dal semplice al complesso) gli argomenti lo seguono.
- Le discipline sono 93: aggiungerne altre rimpicciolisce la vista generale. Prima si valuta se è un ramo di una che c'è già.

Percorsi, in `mappa/percorsi/<disciplina>.md`:

```md
# Disciplina

## Intermedio
Argomento: prerequisito, prerequisito, Altra disciplina/Argomento
```

- Un prerequisito è una cosa **senza cui non si può cominciare** l'argomento, non una cosa utile o simile. Dove l'ordine non è obbligato non si inventa.
- Si scrivono solo quelli diretti: il build si ferma se uno è già compreso in un altro, se c'è un giro a vuoto, se manca un argomento o se un prerequisito sta in un livello successivo.
- I livelli sono sempre tre, con questi nomi: Base (si capisce partendo da zero o quasi), Intermedio (servono le basi), Avanzato (serve l'intermedio).

### Aggiungere il dettaglio di una disciplina

1. Scrivere `mappa/dettagli/<disciplina>.md` con tutti i suoi argomenti.
2. `node strumenti/persone.mjs` (circa 2 persone al secondo; se Wikidata rallenta si aspetta, mai in parallelo): ogni persona deve esistere; guardare gli avvisi e le descrizioni, perché un omonimo passa facilmente («Hans Geiger» era un calciatore) e Wikidata a volte sbaglia le date: lo script le confronta con Wikipedia (con `--date`: su tutte le persone Wikipedia lo rallenta per ore, meglio solo sulle nuove) e segnala anche la stessa persona scritta in due modi. Le descrizioni che mancano in italiano si scrivono a mano in `dati/persone.json`.
   Prima ancora: `node strumenti/controlla.mjs mappa/dettagli/<disciplina>.md` trova argomenti mancanti, doppioni e rami fuori misura.
3. `node strumenti/copertura.mjs <parola inglese della sezione>`: leggere cosa manca e aggiungere i buchi veri. Molte voci ci sono già con un altro nome: non si insegue il 100%.
4. `node strumenti/persone-inglese.mjs` e `node strumenti/voci.mjs` per nomi inglesi e voci di Wikipedia. Vanno rivisti tutti, non solo i «?»: un titolo uguale può essere un'altra cosa («Campo»). Le correzioni si applicano con `node strumenti/voci.mjs correzioni.tsv`, che controlla che le voci esistano.
5. Per storia e arte, le date in `dati/date.json`. Un'icona in `dati/icone.json` se la disciplina è nuova.
6. `npm run build` e misura delle sovrapposizioni.

## Sviluppo e pubblicazione

- Locale: `portless teacher npx astro dev` → http://teacher.localhost
- Prova: `npm run build`. Dopo modifiche a disegno o contenuti, controllare a 1440, 1280 e 390 px che i nomi non si sovrappongano.
- Pubblicazione: ogni versione nuova va online senza chiedere (deciso da Davide il 23 dicembre 2026): commit, push, `npm run deploy` (Cloudflare Workers; mai `wrangler deploy` da solo, salta i pacchetti delle persone), controllo dal vivo, persone comprese.
- La versione precedente (mappa in pixel art con lezioni e progressi) è in git, fino al commit `8d7f124`.
