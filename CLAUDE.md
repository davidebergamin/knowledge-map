# La mappa della conoscenza umana

(Il repository e il Worker si chiamano ancora `universal-teacher`.)

## Goal

**Fare la mappa più completa, precisa e chiara di tutto quello che gli esseri umani sanno.** Chi apre il sito capisce in pochi secondi com'è fatto il sapere, quali discipline esistono e cosa c'è dentro ognuna. Oggi una cosa così manca.

Il sito è **solo la mappa**. Niente lezioni, schede, prerequisiti, progressi, punti, account: per imparare ci sono i libri, internet e le AI. Prima di aggiungere qualsiasi cosa: rende la mappa più completa, più precisa o più chiara? Se no, non si aggiunge.

## Regole

- **Si capisce senza cliccare.** Tutti i nomi di una vista sono visibili e orizzontali. Cliccare serve per scendere di livello, mai per capire.
- **Un solo disegno.** Centro, gruppi, foglie: la vista generale e ogni disciplina usano lo stesso componente. Niente viste speciali.
- **Design minimalista e moderno**: fondo bianco, un solo carattere (Instrument Sans), il colore dice a quale area appartiene una cosa. Niente decorazioni.
- **Precisione**: nomi italiani in uso, ogni voce nel posto giusto. Nel dubbio si verifica su una fonte, non si inventa.
- **Tutto il sapere**, non solo quello accademico: anche arti, mestieri e vita pratica. E non solo quello europeo.

## Dove sta cosa

| Percorso | Cosa contiene |
|---|---|
| `mappa/NN-area.md` | I contenuti: un file per area, l'ordine dei file è l'ordine sulla mappa |
| `src/lib/mappa.ts` | Legge i file e li controlla: un errore ferma il build con file e riga |
| `src/lib/disposizione.ts` | Calcola posizioni e fili, in percentuale |
| `src/components/Mappa.astro` | Il disegno, uguale per tutte le viste |
| `src/components/Cerca.astro` | La ricerca (tasto `/`), sull'indice `indice.json` |

### Formato dei contenuti

```md
# Area

## Disciplina
Ramo: argomento, argomento, argomento
```

- Una disciplina ha 5-9 rami, un ramo 3-8 argomenti. Oltre i 50 argomenti per disciplina i nomi diventano troppo piccoli: meglio dividere la disciplina.
- Niente virgole nei nomi; nomi brevi. Lo stesso argomento può stare in discipline diverse, non due volte nella stessa.
- Dove c'è un ordine naturale (tempo, dal semplice al complesso) gli argomenti lo seguono.
- Le discipline sono 91: aggiungerne altre rimpicciolisce la vista generale. Prima si valuta se è un ramo di una che c'è già.

## Sviluppo e pubblicazione

- Locale: `portless teacher npx astro dev` → http://teacher.localhost
- Prova: `npm run build`. Dopo modifiche a disegno o contenuti, controllare a 1440, 1280 e 390 px che i nomi non si sovrappongano.
- Pubblicazione: Cloudflare Workers, `npm run deploy`. Solo se Davide lo chiede.
- La versione precedente (mappa in pixel art con lezioni e progressi) è in git, fino al commit `8d7f124`.
