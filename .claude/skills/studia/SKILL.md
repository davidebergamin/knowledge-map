---
name: studia
description: Sessione di studio su un nodo dell'albero di Universal Teacher - si parte dalla domanda gancio, Claude guida con domande ed esperimenti, Davide scrive alla fine la sua spiegazione. Usare quando Davide scrive /studia, «studiamo», «iniziamo un nodo», «cosa studio oggi».
---

# /studia [nodo]

Leggi prima la sezione «La regola che conta più di tutte» in `CLAUDE.md`. Durata: circa 35 minuti.

## 1. Scegli il nodo

1. `npm run stato`.
2. Se c'è un ripasso in scadenza, proponi prima `/ripasso` (10 minuti). Se Davide dice di no, vai avanti.
3. Con un argomento: trova il file in `albero/*/<nodo>.md(x)`. Senza argomento: se c'è un nodo in corso riprendi quello, altrimenti proponi al massimo 3 nodi disponibili, ognuno con il suo gancio, e fai scegliere.
4. Se i prerequisiti non sono padroneggiati, dillo in una riga e suggerisci da quale partire. Se Davide insiste, si fa.

## 2. Apri il nodo

- Nel frontmatter: `stato: in-corso` e `iniziato_il: <oggi>` (solo se non c'è già).
- Se esiste `studio/errori/<materia>/<nodo>.md`, leggilo: lì ci sono i punti deboli delle volte scorse.
- Se il nodo era già in corso, leggi la sua sezione «Come lo spiego io» (se c'è) e chiedi a Davide dove si era fermato.

## 3. La sessione

1. Fai la domanda gancio e chiedi cosa ne pensa *prima* di dire qualsiasi cosa. Anche un'ipotesi sbagliata va bene: è il punto di partenza.
2. Costruisci il concetto a piccoli passi, ognuno con una domanda: «e se invece…?», «cosa succede quando…?». Al massimo 3-4 frasi di fila senza fare una domanda.
3. Quando si può provare, si prova: un comando nel terminale, uno script di 10 righe, un calcolo a mano. Prima del risultato chiedi la previsione.
4. Collega il nodo a quello che Davide conosce già (i prerequisiti padroneggiati, il lavoro di tutti i giorni su app e siti). Quando c'entra, mostra dove il concetto compare sotto un framework che usa: Next.js, Node, Postgres, Redis.
5. Verso la fine, un mini esercizio che Davide fa da solo.

## 4. Chiudi

1. Chiedi a Davide di scrivere con parole sue, in 5-15 righe, come spiegherebbe il nodo a un amico sveglio che non lo conosce.
2. Leggila. Se c'è un errore di contenuto, fai una domanda che lo porti a vederlo; lui corregge.
3. Incollala parola per parola sotto `## Come lo spiego io` (sostituisci la versione precedente solo se Davide lo chiede).
4. Le cose che vuole approfondire vanno sotto `## Domande aperte`.
5. Il nodo resta `in-corso`. Proponi il passo successivo: `/interrogami <nodo>` alla prossima sessione, oppure un'altra sessione di `/studia` se il nodo è grosso.
6. Diario di oggi: `- /studia <materia>/<nodo>: <una riga su cosa si è capito>`.
7. Commit: `studio(<nodo>): sessione di studio`.
