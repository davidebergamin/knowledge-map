---
name: completa
description: Segna come completato un nodo di Universal Teacher che Davide ha studiato per conto suo (letto, visto un video, fatto un corso), con un controllo veloce e la sua spiegazione. Usare quando Davide scrive /completa, «segnalo come fatto», «l'ho già studiato», «completato».
---

# /completa <nodo>

Qualsiasi nodo si può completare, anche se i suoi prerequisiti non sono fatti: l'albero consiglia un ordine, non lo impone.

1. `npm run stato`, poi apri il nodo.
2. Chiedi a Davide dove l'ha studiato (libro, video, articolo): va sotto `## Fonti` nel nodo, con il link se c'è.
3. Controllo veloce: **due domande** sul cuore del nodo, una alla volta. Non è un esame: serve solo a vedere se resta qualcosa.
   - Se risponde bene, si va avanti.
   - Se una risposta mostra un buco, diglielo in una riga e proponi `/studia <nodo>`. Se Davide vuole completarlo lo stesso, si completa e il buco va in `studio/errori/<materia>/<nodo>.md` (lo ripescherà il ripasso).
4. Chiedi la sua spiegazione in 5-15 righe e incollala parola per parola sotto `## Come lo spiego io`. Se preferisce scriverla dopo, il nodo si completa lo stesso: la pagina mostrerà che manca.
5. Frontmatter: `stato: completato`, `completato_il: <oggi>`, `ripassi: 0`, `prossimo_ripasso: <oggi + 3 giorni>`.
6. Ricorda che c'è `/boss <nodo>` per passare a padroneggiato, quando vuole.

Diario: `- /completa <materia>/<nodo>: <fonte>`. Commit: `studio(<nodo>): completato`.
