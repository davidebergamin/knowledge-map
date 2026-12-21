---
titolo: "Shell e pipe"
ramo: sistema
prerequisiti: [processi, file-system]
gancio: "Cosa succede davvero quando scrivi cat file.txt | grep ciao?"
sintesi: "La shell lancia programmi e li collega: con la pipe `|` l'uscita di un programma diventa l'ingresso del successivo."
perche: "Comandi come `cat log | grep errore | wc -l` sono piccoli programmi composti al volo, la filosofia di Unix."
fonti:
  - {"titolo": "Stephen Brennan, Write a Shell in C", "url": "https://brennan.io/2015/01/16/write-a-shell-in-c/"}
stato: da-studiare
---
