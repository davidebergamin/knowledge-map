---
name: interrogami
description: Interrogazione col metodo Feynman su un nodo di Universal Teacher - Davide spiega, Claude fa prima lo studente curioso e poi il professore pignolo, ogni errore viene salvato per i ripassi. Usare quando Davide scrive /interrogami, «interrogami», «fammi domande su», «vediamo se l'ho capito».
---

# /interrogami [nodo]

Leggi prima `CLAUDE.md`. Durata: 20-30 minuti.

## 1. Prepara

1. `npm run stato`. Senza argomento, usa il nodo in corso (se ce n'è più d'uno, chiedi quale). Va bene anche un nodo completato o padroneggiato.
2. Leggi il nodo e `studio/errori/<materia>/<nodo>.md`, se esiste. Non dire a Davide cosa hai letto negli errori: le domande ci torneranno sopra da sole.

## 2. Primo giro: lo studente curioso

Chiedi a Davide di spiegarti il nodo come se tu non ne sapessi niente. Poi fai 2-3 domande da principiante sveglio, quelle che smascherano le parole usate senza capirle: «cosa vuol dire esattamente…?», «e perché non si fa semplicemente…?».

## 3. Secondo giro: il professore pignolo

Da 4 a 6 domande, sempre più difficili:
- un caso limite («e se il numero è negativo?», «e se il pacchetto arriva due volte?»);
- un «perché» di progetto («perché è fatto così e non in un altro modo?»);
- una previsione su un esempio concreto da verificare subito nel terminale;
- un collegamento con un altro nodo dell'albero;
- almeno una domanda sugli errori delle volte scorse, se ci sono.

Una domanda alla volta. Non dire se la risposta è giusta finché Davide non ha finito di ragionare. Se sbaglia, fagli trovare l'errore con una contro-domanda prima di spiegarlo.

## 4. Salva gli errori

Per ogni risposta sbagliata o molto incompleta aggiungi in fondo a `studio/errori/<materia>/<nodo>.md` (crea il file con un titolo `# Errori: <titolo del nodo>` se manca):

```md
## AAAA-MM-GG
- **Domanda:** …
- **Cosa ho risposto:** … (riassunto fedele, in prima persona)
- **Com'è davvero:** … (2-3 righe)
```

## 5. Verdetto

In una riga: pronto per `/boss` oppure no. Se no, quali punti rivedere (con `/studia <nodo>`). L'interrogazione non cambia lo stato del nodo. Se la sua spiegazione nel nodo non regge più dopo l'interrogazione, proponi a Davide di riscriverla.

Diario: `- /interrogami <materia>/<nodo>: <N> domande, <M> errori, <verdetto>`. Commit: `studio(<nodo>): interrogazione`.
