# Intelligenza artificiale

## Agenti intelligenti
Struttura: Sensori, Attuatori, Ambiente, Funzione di utilità
Tipi: Agente reattivo, Agente con modello, Agente con obiettivi, Agente che apprende
Ambienti: Osservabile, Parzialmente osservabile, Deterministico, Stocastico
Più agenti: Sistemi multiagente, Cooperazione, Negoziazione, Intelligenza di sciame
Oggi: Agenti basati su modelli linguistici, Uso di strumenti, Assistenti virtuali, Guida autonoma
Persone: Herbert Simon, Marvin Minsky, Rodney Brooks, Stuart Russell, Peter Norvig

## Ricerca nello spazio degli stati
Basi: Stato iniziale, Stato obiettivo, Azioni, Albero di ricerca
Non informata: Ricerca in ampiezza, Ricerca in profondità, Approfondimento iterativo, Costo uniforme
Informata: Euristica, A*, Ricerca golosa, Salita in collina
Giochi: Minimax, Potatura alfa-beta, Ricerca ad albero Monte Carlo, Deep Blue, AlphaGo
Vincoli: Soddisfacimento di vincoli, Backtracking, Propagazione dei vincoli
Persone: Claude Shannon, Arthur Samuel, Allen Newell, Herbert Simon, Nils Nilsson, Feng-hsiung Hsu, Demis Hassabis

## Rappresentazione della conoscenza
Forme: Reti semantiche, Frame, Regole, Logica descrittiva
Ontologie: Ontologia, Tassonomia, Grafo di conoscenza, Web semantico
Ragionamento: Inferenza, Ragionamento non monotono, Ragionamento temporale, Unificazione
Incertezza: Reti bayesiane, Logica fuzzy, Fattori di certezza
Problemi: Senso comune, Problema della cornice, Acquisizione della conoscenza
Persone: John McCarthy, Marvin Minsky, Judea Pearl, Douglas Lenat, Tim Berners-Lee

## Sistemi esperti
Parti: Base di conoscenza, Motore inferenziale, Interfaccia, Modulo di spiegazione
Inferenza: Concatenazione in avanti, Concatenazione all'indietro, Regole se-allora
Esempi: DENDRAL, MYCIN, XCON, Prolog
Limiti: Acquisizione della conoscenza, Fragilità, Manutenzione delle regole, Inverno dell'IA
Persone: Edward Feigenbaum, Joshua Lederberg, Edward Shortliffe, Alain Colmerauer

## Pianificazione automatica
Basi: Azioni, Precondizioni, Effetti, Obiettivi
Metodi: STRIPS, Pianificazione gerarchica, Pianificazione a ordine parziale, Grafo di pianificazione
Incertezza: Processi decisionali di Markov, Pianificazione condizionale, Ripianificazione
Usi: Robotica, Logistica, Missioni spaziali, Pianificazione del moto
Persone: Allen Newell, Herbert Simon, Richard Fikes, Nils Nilsson

## Apprendimento supervisionato
Basi: Esempi etichettati, Caratteristiche, Insieme di addestramento, Insieme di test
Compiti: Classificazione, Regressione, Ordinamento
Algoritmi: Regressione logistica, Macchine a vettori di supporto, K vicini più prossimi, Classificatore bayesiano ingenuo, Reti neurali
Valutazione: Accuratezza, Precisione e richiamo, Matrice di confusione, Curva ROC, Convalida incrociata
Teoria: Funzione di perdita, Discesa del gradiente, Dimensione VC, Apprendimento PAC
Persone: Ronald Fisher, Arthur Samuel, Vladimir Vapnik, Leslie Valiant, Corinna Cortes, Tom Mitchell

## Apprendimento non supervisionato
Raggruppamento: K-means, Raggruppamento gerarchico, DBSCAN, Misture di gaussiane
Ridurre le dimensioni: Analisi delle componenti principali, t-SNE, UMAP, Autoencoder
Altri compiti: Rilevamento di anomalie, Stima della densità, Regole di associazione
Rappresentazioni: Apprendimento auto-supervisionato, Apprendimento contrastivo, Mappe auto-organizzanti
Persone: Teuvo Kohonen, Geoffrey Hinton, Yann LeCun

## Apprendimento per rinforzo
Basi: Agente, Ambiente, Ricompensa, Stato, Azione
Concetti: Politica, Funzione valore, Equazione di Bellman, Esplorazione e sfruttamento
Algoritmi: Q-learning, Differenze temporali, Gradiente della politica, Metodi attore-critico
Successi: TD-Gammon, Giochi Atari, AlphaGo, AlphaZero
Estensioni: Apprendimento per imitazione, Rinforzo da riscontri umani, Modellazione della ricompensa
Persone: Richard Bellman, Andrew Barto, Richard Sutton, Gerald Tesauro, David Silver, Demis Hassabis

## Alberi di decisione
Struttura: Nodo di decisione, Ramo, Foglia, Profondità
Costruzione: Guadagno di informazione, Impurità di Gini, Entropia, Potatura
Algoritmi: ID3, C4.5, CART
Insiemi di alberi: Foreste casuali, Bagging, Boosting, AdaBoost, Gradient boosting
Persone: Leo Breiman, Ross Quinlan, Jerome Friedman, Yoav Freund, Robert Schapire

## Sovradattamento
Cause: Troppi parametri, Pochi dati, Rumore, Fuga di dati
Diagnosi: Errore di addestramento, Errore di generalizzazione, Curva di apprendimento, Insieme di convalida
Rimedi: Regolarizzazione, Dropout, Arresto anticipato, Aumento dei dati, Convalida incrociata
Teoria: Distorsione e varianza, Sottoadattamento, Doppia discesa, Rasoio di Occam
Persone: Andrej Tichonov, Vladimir Vapnik, Robert Tibshirani, Geoffrey Hinton

## Percettrone
Parti: Ingressi, Pesi, Soglia, Funzione di attivazione
Origini: Neurone di McCulloch-Pitts, Regola di Hebb, Mark I Perceptron
Apprendere: Regola di aggiornamento, Tasso di apprendimento, Convergenza
Limiti: Separabilità lineare, Problema dello XOR, Inverno dell'IA
Sviluppi: Percettrone multistrato, Teorema di approssimazione universale, ADALINE
Persone: Warren McCulloch, Walter Pitts, Donald Hebb, Frank Rosenblatt, Bernard Widrow, Marvin Minsky, Seymour Papert

## Retropropagazione
Basi: Funzione di perdita, Gradiente, Regola della catena, Grafo computazionale
Passi: Passo in avanti, Passo all'indietro, Aggiornamento dei pesi, Epoca
Ottimizzatori: Discesa stocastica del gradiente, Momento, Adam, Mini-lotti
Problemi: Scomparsa del gradiente, Esplosione del gradiente, Minimi locali, Inizializzazione dei pesi
Rimedi: ReLU, Normalizzazione per lotti, Connessioni residue
Persone: Seppo Linnainmaa, Paul Werbos, David Rumelhart, Geoffrey Hinton, Ronald Williams

## Reti convoluzionali
Parti: Convoluzione, Filtro, Mappa di caratteristiche, Pooling, Strato completamente connesso
Idee: Condivisione dei pesi, Campo recettivo, Invarianza alla traslazione, Gerarchia di caratteristiche
Modelli: Neocognitron, LeNet, AlexNet, VGG, ResNet
Usi: Riconoscimento di immagini, Segmentazione, Immagini mediche, Riconoscimento della scrittura
Persone: David Hubel, Torsten Wiesel, Kunihiko Fukushima, Yann LeCun, Yoshua Bengio, Alex Krizhevsky, Ilya Sutskever

## Reti ricorrenti
Basi: Stato nascosto, Sequenze, Srotolamento nel tempo, Memoria
Varianti: LSTM, GRU, Reti bidirezionali, Reti di Hopfield, Macchina di Boltzmann
Problemi: Scomparsa del gradiente, Dipendenze a lungo termine, Lentezza sequenziale
Usi: Traduzione, Riconoscimento vocale, Generazione di testo, Previsione di serie
Persone: John Hopfield, Jeffrey Elman, Jürgen Schmidhuber, Sepp Hochreiter, Yoshua Bengio, Cho Kyung-hyun

## Transformer
Parti: Auto-attenzione, Attenzione a più teste, Codifica posizionale, Codificatore, Decodificatore
Meccanismo: Query chiave e valore, Punteggi di attenzione, Softmax, Connessioni residue
Modelli: BERT, GPT, T5, Vision Transformer
Efficienza: Finestra di contesto, Cache delle chiavi, Attenzione sparsa, Mistura di esperti
Persone: Yoshua Bengio, Ashish Vaswani, Ilya Sutskever

## Elaborazione del linguaggio naturale
Analisi: Tokenizzazione, Analisi grammaticale, Analisi sintattica, Riconoscimento di entità, Disambiguazione
Rappresentare le parole: Sacco di parole, TF-IDF, Vettori di parole, Word2vec
Compiti: Analisi del sentimento, Riassunto automatico, Risposta a domande, Classificazione di testi
Dialogo: ELIZA, SHRDLU, Chatbot, Assistenti vocali
Persone: Noam Chomsky, Joseph Weizenbaum, Terry Winograd, Karen Spärck Jones, Christopher Manning, Tomáš Mikolov

## Modelli linguistici di grandi dimensioni
Addestramento: Preaddestramento, Previsione del token successivo, Regolazione fine, Rinforzo da riscontri umani
Proprietà: Leggi di scala, Parametri, Finestra di contesto, Capacità emergenti
Uso: Prompt, Esempi nel contesto, Catena di ragionamento, Generazione aumentata dal recupero, Agenti
Limiti: Allucinazioni, Pregiudizi, Data di aggiornamento, Costo energetico
Modelli: GPT, Claude, Gemini, Llama
Persone: Claude Shannon, Ilya Sutskever, Dario Amodei, Sam Altman

## Traduzione automatica
Approcci: Traduzione a regole, Traduzione statistica, Traduzione neurale, Traduzione basata su esempi
Tecniche: Corpora paralleli, Allineamento delle parole, Codificatore-decodificatore, Attenzione
Valutazione: BLEU, Valutazione umana, Post-editing
Storia: Memorandum di Weaver, Esperimento Georgetown-IBM, Rapporto ALPAC, Google Traduttore
Persone: Warren Weaver, Yehoshua Bar-Hillel, Frederick Jelinek, Franz Josef Och

## Riconoscimento vocale
Segnale: Campionamento, Spettrogramma, Coefficienti cepstrali, Rumore di fondo
Modelli: Modelli di Markov nascosti, Modello acustico, Modello linguistico, Reti neurali
Compiti: Trascrizione, Riconoscimento del parlante, Parola di attivazione, Sottotitoli
Direzione opposta: Sintesi vocale, Clonazione della voce, WaveNet
Misura: Tasso di errore sulle parole, Accenti, Vocabolario
Persone: Frederick Jelinek, Lawrence Rabiner, James Baker, Raj Reddy, Lee Kai-fu

## Visione artificiale
Elaborazione: Filtri, Rilevamento dei bordi, Segmentazione, Punti caratteristici
Spazio: Visione stereoscopica, Stima della profondità, Ricostruzione 3D, Flusso ottico
Compiti: Rilevamento di oggetti, Tracciamento, Stima della posa, Riconoscimento ottico dei caratteri
Usi: Guida autonoma, Controllo di qualità, Immagini mediche, Videosorveglianza
Persone: Lawrence Roberts, David Marr, Takeo Kanade, Li Fei-Fei

## Riconoscimento di immagini
Compiti: Classificazione, Localizzazione, Segmentazione semantica, Didascalie automatiche
Dati: ImageNet, MNIST, Etichettatura, Aumento dei dati
Volti: Rilevamento dei volti, Riconoscimento facciale, Autovolti, Riconoscimento delle espressioni
Problemi: Esempi avversari, Pregiudizi nei dati, Sorveglianza
Persone: Yann LeCun, Li Fei-Fei, Alex Krizhevsky, Geoffrey Hinton, Joy Buolamwini

## Generazione di immagini
Modelli: Reti generative avversarie, Autoencoder variazionali, Modelli di diffusione, Modelli autoregressivi
Uso: Da testo a immagine, Da immagine a immagine, Riempimento, Trasferimento di stile, Generazione di video
Strumenti: DALL-E, Midjourney, Stable Diffusion
Questioni: Deepfake, Diritto d'autore, Filigrana, Dati di addestramento
Persone: Harold Cohen, Ian Goodfellow

## Modelli di diffusione
Processo: Aggiunta di rumore, Rimozione del rumore, Passi temporali, Programma del rumore
Guida: Condizionamento sul testo, Guida senza classificatore, Prompt negativo
Architetture: U-Net, Diffusione latente, Diffusion Transformer, Autoencoder
Usi: Immagini, Video, Audio, Struttura delle proteine
Persone: David Baker

## Allineamento
Problemi: Specificare gli obiettivi, Ricompensa aggirata, Generalizzazione errata, Inganno
Tecniche: Rinforzo da riscontri umani, IA costituzionale, Supervisione scalabile, Prove di attacco
Idee: Convergenza strumentale, Tesi dell'ortogonalità, Problema del controllo, Correggibilità
Governo: Valutazioni di sicurezza, Regolamentazione, Trasparenza
Persone: Norbert Wiener, Isaac Asimov, Eliezer Yudkowsky, Stuart Russell, Nick Bostrom, Paul Christiano

## Interpretabilità
Domande: Modelli a scatola nera, Spiegazione locale, Spiegazione globale, Fiducia
Metodi: Importanza delle caratteristiche, Valori di Shapley, LIME, Mappe di salienza
Dentro la rete: Interpretabilità meccanicistica, Circuiti, Sovrapposizione, Autoencoder sparsi
Modelli chiari: Alberi di decisione, Regressione lineare, Regole
Persone: Lloyd Shapley, Cynthia Rudin, Chris Olah

## Etica dell'intelligenza artificiale
Equità: Pregiudizi algoritmici, Discriminazione, Rappresentatività dei dati, Metriche di equità
Persone e diritti: Privacy, Consenso, Sorveglianza, Diritto alla spiegazione
Società: Lavoro e automazione, Disinformazione, Concentrazione di potere, Impatto ambientale
Responsabilità: Armi autonome, Incidenti, Regolamento europeo sull'IA, Supervisione umana
Persone: Joseph Weizenbaum, Luciano Floridi, Kate Crawford, Timnit Gebru, Joy Buolamwini

## Test di Turing
Gioco: Gioco dell'imitazione, Giudice, Conversazione scritta, Inganno
Obiezioni: Stanza cinese, Obiezione di Lady Lovelace, Coscienza, Comportamento e comprensione
Programmi: ELIZA, PARRY, Eugene Goostman, Modelli linguistici
Alternative: Schemi di Winograd, CAPTCHA, Premio Loebner
Persone: Ada Lovelace, Alan Turing, Joseph Weizenbaum, John Searle, Hugh Loebner, Luis von Ahn

## Intelligenza artificiale generale
Definizioni: IA ristretta, IA generale, Superintelligenza, IA forte e debole
Strade: Aumento di scala, Architetture cognitive, Emulazione del cervello, Apprendimento continuo
Misure: Test di riferimento, ARC, Capacità di trasferimento
Scenari: Esplosione dell'intelligenza, Singolarità tecnologica, Rischio esistenziale, Automazione della ricerca
Persone: Irving John Good, John McCarthy, Hans Moravec, Ray Kurzweil, Nick Bostrom, Shane Legg, Demis Hassabis, François Chollet
