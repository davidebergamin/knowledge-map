---
name: studia
description: Sessione di studio su un nodo dell'albero di Universal Teacher - si parte dalla domanda gancio, Claude guida con domande ed esperimenti, Davide scrive alla fine la sua spiegazione. Usare quando Davide scrive /studia, «studiamo», «iniziamo un nodo», «cosa studio oggi».
---

# /studia [nodo]

Leggi prima la sezione «La regola che conta più di tutte» in `CLAUDE.md`. Durata: circa 35 minuti.

## 1. Scegli il nodo

1. `npm run stato`.
2. Se c'è un ripasso in scadenza, proponi prima `/ripasso` (10 minuti). Se Davide dice di no, vai avanti.
3. Con un argomento: trova il file in `albero/*/<nodo>.md(x)`. Senza argomento: se c'è un nodo in corso riprendi quello, altrimenti proponi al massimo 3 nodi consigliati, ognuno con il suo gancio, e fai scegliere.
4. Qualsiasi nodo si può studiare, anche se le sue basi non sono fatte. In quel caso, durante la sessione, quando serve un concetto di un prerequisito spiegalo in breve (sempre con domande) invece di fermarti.

## 2. Apri il nodo

- Nel frontmatter: `stato: in-corso` e `iniziato_il: <oggi>` (solo se non c'è già).
- Se esiste `studio/errori/<materia>/<nodo>.md`, leggilo: lì ci sono i punti deboli delle volte scorse.
- Leggi la scheda del nodo (`sintesi`, `perche`, `ponti`, `fonti`): è il punto di partenza, e i ponti sono buoni collegamenti da far scoprire a Davide verso la fine.
- Se il nodo ha una `## Lezione` sul sito, chiedi se l'ha già letta. Se sì, non rifarla: parti da «raccontami cosa hai capito» e lavora sui buchi e sull'approfondimento. Se non c'è lezione, va benissimo: la spiegazione la fai tu, a domande, in questa sessione.
- Se il nodo era già in corso, leggi la sua sezione «Come lo spiego io» (se c'è) e chiedi a Davide dove si era fermato.

## 3. La sessione

1. Fai la domanda gancio e chiedi cosa ne pensa *prima* di dire qualsiasi cosa. Anche un'ipotesi sbagliata va bene: è il punto di partenza.
2. Costruisci il concetto a piccoli passi, ognuno con una domanda: «e se invece…?», «cosa succede quando…?». Al massimo 3-4 frasi di fila senza fare una domanda.
3. Quando si può provare, si prova: un comando nel terminale, uno script di 10 righe, un calcolo a mano. Prima del risultato chiedi la previsione.
4. Collega il nodo a quello che Davide conosce già, e ai suoi ponti sulla mappa («dove hai già visto questa idea?») (i prerequisiti padroneggiati, il lavoro di tutti i giorni su app e siti). Quando c'entra, mostra dove il concetto compare sotto un framework che usa: Next.js, Node, Postgres, Redis.
5. Verso la fine, un mini esercizio che Davide fa da solo.

## 4. Chiudi

1. Chiedi a Davide di scrivere con parole sue, in 5-15 righe, come spiegherebbe il nodo a un amico sveglio che non lo conosce.
2. Leggila. Se c'è un errore di contenuto, fai una domanda che lo porti a vederlo; lui corregge.
3. Incollala parola per parola sotto `## Come lo spiego io` (sostituisci la versione precedente solo se Davide lo chiede).
4. Le cose che vuole approfondire vanno sotto `## Domande aperte`.
5. Chiedi a Davide se il nodo è chiuso per lui. Se sì: `stato: completato`, `completato_il: <oggi>`, `ripassi: 0`, `prossimo_ripasso: <oggi + 3 giorni>`. Se no, resta `in-corso`. In tutti e due i casi ricorda le strade possibili: `/interrogami <nodo>` per trovare i buchi, `/boss <nodo>` per padroneggiarlo.
6. Diario di oggi: `- /studia <materia>/<nodo>: <una riga su cosa si è capito>`.
7. Commit: `studio(<nodo>): sessione di studio`.
