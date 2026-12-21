---
titolo: "Thread e concorrenza"
ramo: sistema
prerequisiti: [processi]
gancio: "Perché due thread che sommano 1 a un contatore possono perdere dei conteggi?"
sintesi: "Più thread condividono la stessa memoria e girano insieme. Senza lock o altri accordi, si pestano i piedi (race condition)."
perche: "Bug che capitano una volta su mille, deadlock e il motivo per cui Node ha scelto un solo thread con l'event loop."
ponti: [gpu-parallelismo]
fonti:
  - {"titolo": "Operating Systems: Three Easy Pieces", "url": "https://pages.cs.wisc.edu/~remzi/OSTEP/"}
stato: da-studiare
---
