---
name: ripasso
description: Ripasso dilazionato di Universal Teacher - domande rapide sui nodi padroneggiati in scadenza, pescando dagli errori passati, e aggiornamento del calendario. Usare quando Davide scrive /ripasso, «ripassiamo», «cosa devo ripassare», o all'inizio di una sessione se ci sono nodi arrugginiti.
---

# /ripasso

Durata: circa 10 minuti.

1. `npm run stato`. Prendi i nodi «da ripassare oggi», i più in ritardo per primi, al massimo 3. Se non ce n'è nessuno, dillo e proponi `/studia`.
2. Vale per i nodi completati e per quelli padroneggiati. Per ogni nodo, 2 domande rapide (si risponde in un paio di frasi o con un calcolo):
   - almeno una presa da `studio/errori/<materia>/<nodo>.md`, se esiste, riformulata in modo diverso dall'originale;
   - l'altra su un punto centrale del nodo, con un'angolazione nuova rispetto all'ultima volta.
3. Esito per nodo:
   - **Tutte e due giuste:** `ripassi` + 1, `prossimo_ripasso` = oggi + `INTERVALLI[ripassi vecchio + 1]` giorni (vedi `src/lib/albero-core.mjs`; oltre l'ultimo si usa l'ultimo).
   - **Almeno una sbagliata:** `ripassi` resta uguale, `prossimo_ripasso` = oggi + 3 giorni, l'errore va salvato in `studio/errori/` nel solito formato. Lo stato non cambia.
4. Alla fine, una riga con le date dei prossimi ripassi.

Diario: `- /ripasso: <nodi> (<quanti superati>)`. Commit: `studio(ripasso): <nodi>`.
