---
titolo: "Event loop"
ramo: reti
prerequisiti: [socket, thread-concorrenza]
gancio: "Come fa un solo thread a servire migliaia di client nello stesso momento?"
sintesi: "Un solo thread che aspetta eventi (dati in arrivo, timer) e fa girare il codice associato a ognuno, senza mai bloccarsi ad aspettare."
perche: "È il cuore di Node.js e del browser: spiega `await`, le callback e perché un ciclo pesante blocca tutto."
fonti:
  - {"titolo": "Node.js, The Node.js Event Loop", "url": "https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick"}
stato: da-studiare
---
