---
name: costruisci
description: Costruire insieme la simulazione interattiva di un nodo di Universal Teacher, da mettere sulla sua pagina del sito - Davide decide cosa deve mostrare, Claude scrive il codice, si controlla nel browser. Usare quando Davide scrive /costruisci, «facciamo la simulazione», «rendiamolo interattivo».
---

# /costruisci [nodo]

Leggi prima `CLAUDE.md`. Durata: un'ora (di solito il sabato).

## 1. Progetta con Davide

1. Chiedi a Davide: «qual è la cosa che, vista muoversi, ti ha fatto capire il nodo?». La simulazione mostra quella e basta.
2. Concorda in 3-4 righe: cosa si vede, cosa si può toccare (trascinare, cliccare, uno slider), cosa deve notare chi la usa. Esempi: i bit che si accendono e il numero che cambia; una hash table in cui inserisci chiavi e vedi le collisioni; due thread che si contendono un contatore.
3. La matematica o la logica della simulazione la ragiona Davide (chiedi a lui come deve comportarsi in ogni caso); il codice lo scrive Claude.

## 2. Costruisci

- Componente in `src/components/simulazioni/<Nome>.astro`, HTML + CSS + uno `<script>` senza librerie esterne. Prendi `Bit.astro` come modello: stessi colori (variabili CSS del sito), tastiera funzionante, `prefers-reduced-motion` rispettato, leggibile su telefono.
- Se il nodo è `.md`, rinominalo in `.mdx`. Aggiungi l'import dopo il frontmatter e il componente sotto `## Da toccare`:
  ```mdx
  import Nome from '../../src/components/simulazioni/Nome.astro';
  ```
- Accanto alla simulazione, una o due frasi su cosa provare («prova a inserire due chiavi che finiscono nello stesso secchio»). Le scrive Davide.

## 3. Controlla

1. `npm run build` deve passare.
2. Apri la pagina del nodo (`portless teacher npx astro dev` → http://teacher.localhost/informatica/<nodo>/) e provala davvero: desktop, larghezza mobile, solo tastiera. Guarda la console per eventuali errori.
3. Chiedi a Davide di usarla e di dire se mostra quello che voleva.

Diario: `- /costruisci <materia>/<nodo>: <cosa fa la simulazione>`. Commit: `feat(<nodo>): simulazione interattiva`.
