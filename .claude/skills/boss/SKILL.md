---
name: boss
description: La prova finale di un nodo di Universal Teacher - un solo problema vero da risolvere senza aiuti; se Davide lo supera il nodo diventa padroneggiato e parte il calendario dei ripassi. Usare quando Davide scrive /boss, «boss fight», «sblocchiamo il nodo», «sono pronto».
---

# /boss [nodo]

Leggi prima `CLAUDE.md`.

## 1. Prepara il boss

1. `npm run stato`. Senza argomento, usa il nodo in corso. Il boss si può tentare su qualsiasi nodo, in qualsiasi stato: anche senza averlo studiato qui.
2. Leggi il nodo e i suoi errori in `studio/errori/`.
3. Inventa **un** problema che si risolve solo se il concetto è capito davvero, non a memoria. Deve richiedere 15-30 minuti. Tipi che funzionano:
   - scrivere un programma piccolo (per esempio: una hash table con gestione delle collisioni, in un linguaggio a scelta di Davide);
   - prevedere a mano il comportamento di un codice o di un circuito, poi verificarlo;
   - progettare: «come faresti a…?», con vincoli precisi;
   - trovare il bug in un pezzo di codice che sbaglia proprio su quel concetto.
   Se ci sono errori passati, il boss ci passa sopra.
4. Scrivi il problema in modo completo e chiaro, con un criterio di riuscita verificabile (un test che deve passare, un numero da ottenere, cosa deve contenere la risposta).

## 2. Il combattimento

- Niente spiegazioni né indizi spontanei. Rispondi solo a domande sul testo del problema.
- Davide può chiedere **un solo indizio**. Se lo usa, il boss vale lo stesso ma lo scrivi nel diario.
- Se il problema ha del codice, si esegue davvero: il criterio di riuscita si verifica eseguendolo, non a occhio.

## 3. Esito

**Superato:**
- Frontmatter: `stato: padroneggiato`, `padroneggiato_il: <oggi>`, `ripassi: 0`, `prossimo_ripasso: <oggi + 3 giorni>`. Se mancava, aggiungi anche `completato_il: <oggi>`.
- Dì quali nodi sono diventati consigliati (`npm run stato` dopo la modifica) con i loro ganci.
- Se la spiegazione di Davide nel nodo manca o è debole, chiedigli di completarla adesso: sul sito è quella che si vede.
- Proponi `/costruisci <nodo>` se il nodo non ha ancora una simulazione.

**Non superato:**
- Spiega l'errore solo dopo che Davide ci ha provato fino in fondo. Salvalo in `studio/errori/<materia>/<nodo>.md` (stesso formato di `/interrogami`).
- Lo stato del nodo non cambia. Il prossimo boss sarà un problema diverso, in un altro giorno.

Diario: `- /boss <materia>/<nodo>: superato | non superato (con un indizio | senza indizi)`. Commit: `studio(<nodo>): boss superato` oppure `studio(<nodo>): boss da ritentare`.
