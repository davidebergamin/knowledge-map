# Intelligenza artificiale

## Agenti intelligenti
Struttura: Sensori, Attuatori, Ambiente, Funzione di utilità
Tipi: Agente reattivo, Agente con modello, Agente con obiettivi, Agente che apprende
Ambienti: Osservabile, Parzialmente osservabile, Deterministico, Stocastico
Più agenti: Sistemi multiagente, Cooperazione, Negoziazione, Intelligenza di sciame, Teoria dei giochi, Modello BDI
Applicazioni: Agenti basati su modelli linguistici, Uso di strumenti, Assistenti virtuali, Guida autonoma

## Ricerca nello spazio degli stati
Basi: Stato iniziale, Stato obiettivo, Azioni, Albero di ricerca
Non informata: Ricerca in ampiezza, Ricerca in profondità, Approfondimento iterativo, Costo uniforme
Informata: Euristica, A*, Ricerca golosa, Salita in collina, Ricerca tabù, Ricerca a fascio
Giochi: Minimax, Potatura alfa-beta, Ricerca ad albero Monte Carlo, Deep Blue, AlphaGo, Scacchi al computer, Stockfish
Vincoli: Soddisfacimento di vincoli, Backtracking, Propagazione dei vincoli, Problema delle otto regine

## Rappresentazione della conoscenza
Forme: Reti semantiche, Frame, Regole, Logica descrittiva
Ontologie: Ontologia, Tassonomia, Grafo di conoscenza, Web semantico, Cyc, Wikidata, OWL, RDF
Ragionamento: Inferenza, Ragionamento non monotono, Ragionamento temporale, Unificazione, Ragionamento basato su casi, Dimostrazione automatica, IA neuro-simbolica
Incertezza: Reti bayesiane, Logica fuzzy, Fattori di certezza
Problemi: Senso comune, Problema della cornice, Acquisizione della conoscenza

## Sistemi esperti
Parti: Base di conoscenza, Motore inferenziale, Interfaccia, Modulo di spiegazione
Inferenza: Concatenazione in avanti, Concatenazione all'indietro, Regole se-allora, Algoritmo Rete
Esempi: DENDRAL, MYCIN, XCON, Prolog
Limiti: Acquisizione della conoscenza, Fragilità, Manutenzione delle regole, Inverno dell'IA

## Pianificazione automatica
Basi: Azioni, Precondizioni, Effetti, Obiettivi
Metodi: STRIPS, Pianificazione gerarchica, Pianificazione a ordine parziale, Grafo di pianificazione, PDDL, Pianificazione come soddisfacibilità
Incertezza: Processi decisionali di Markov, Pianificazione condizionale, Ripianificazione
Usi: Robotica, Logistica, Missioni spaziali, Pianificazione del moto

## Apprendimento supervisionato
Basi: Esempi etichettati, Caratteristiche, Insieme di addestramento, Insieme di test
Compiti: Classificazione, Regressione, Ordinamento
Algoritmi: Regressione logistica, Macchine a vettori di supporto, K vicini più prossimi, Classificatore bayesiano ingenuo, Reti neurali
Valutazione: Accuratezza, Precisione e richiamo, Matrice di confusione, Curva ROC, Convalida incrociata, F1 score
Teoria: Funzione di perdita, Discesa del gradiente, Dimensione VC, Apprendimento PAC, Metodi kernel, Minimizzazione del rischio empirico
Varianti: Apprendimento semi-supervisionato, Apprendimento attivo, Apprendimento con pochi esempi, Apprendimento multiattività

## Apprendimento non supervisionato
Raggruppamento: K-means, Raggruppamento gerarchico, DBSCAN, Misture di gaussiane, Raggruppamento spettrale, OPTICS
Ridurre le dimensioni: Analisi delle componenti principali, t-SNE, UMAP, Autoencoder, Analisi delle componenti indipendenti, Apprendimento di varietà
Altri compiti: Rilevamento di anomalie, Stima della densità, Regole di associazione
Rappresentazioni: Apprendimento auto-supervisionato, Apprendimento contrastivo, Mappe auto-organizzanti

## Apprendimento per rinforzo
Basi: Agente, Ambiente, Ricompensa, Stato, Azione
Concetti: Politica, Funzione valore, Equazione di Bellman, Esplorazione e sfruttamento
Algoritmi: Q-learning, Differenze temporali, Gradiente della politica, Metodi attore-critico, SARSA, Q-learning profondo, PPO
Successi: TD-Gammon, Giochi Atari, AlphaGo, AlphaZero, AlphaStar, OpenAI Five
Estensioni: Apprendimento per imitazione, Rinforzo da riscontri umani, Modellazione della ricompensa, Rinforzo con più agenti, Apprendimento per rinforzo inverso

## Alberi di decisione
Struttura: Nodo di decisione, Ramo, Foglia, Profondità
Costruzione: Guadagno di informazione, Impurità di Gini, Entropia, Potatura
Algoritmi: ID3, C4.5, CART
Insiemi di alberi: Foreste casuali, Bagging, Boosting, AdaBoost, Gradient boosting, XGBoost, LightGBM

## Sovradattamento
Cause: Troppi parametri, Pochi dati, Rumore, Fuga di dati
Diagnosi: Errore di addestramento, Errore di generalizzazione, Curva di apprendimento, Insieme di convalida
Rimedi: Regolarizzazione, Dropout, Arresto anticipato, Aumento dei dati, Convalida incrociata, Regressione ridge, Lasso
Teoria: Distorsione e varianza, Sottoadattamento, Doppia discesa, Rasoio di Occam, Fenomeno del grokking, Teoremi del nessun pasto gratis

## Percettrone
Parti: Ingressi, Pesi, Soglia, Funzione di attivazione
Origini: Neurone di McCulloch-Pitts, Regola di Hebb, Mark I Perceptron
Apprendere: Regola di aggiornamento, Tasso di apprendimento, Convergenza
Limiti: Separabilità lineare, Problema dello XOR, Inverno dell'IA
Sviluppi: Percettrone multistrato, Teorema di approssimazione universale, ADALINE

## Retropropagazione
Basi: Funzione di perdita, Gradiente, Regola della catena, Grafo computazionale
Passi: Passo in avanti, Passo all'indietro, Aggiornamento dei pesi, Epoca
Ottimizzatori: Discesa stocastica del gradiente, Momento, Adam, Mini-lotti, RMSprop, Programma del tasso di apprendimento
Problemi: Scomparsa del gradiente, Esplosione del gradiente, Minimi locali, Inizializzazione dei pesi
Rimedi: ReLU, Normalizzazione per lotti, Connessioni residue, Gradient clipping

## Reti convoluzionali
Parti: Convoluzione, Filtro, Mappa di caratteristiche, Pooling, Strato completamente connesso, Passo
Idee: Condivisione dei pesi, Campo recettivo, Invarianza alla traslazione, Gerarchia di caratteristiche
Modelli: Neocognitron, LeNet, AlexNet, VGG, ResNet, Inception, YOLO
Usi: Riconoscimento di immagini, Segmentazione, Immagini mediche, Riconoscimento della scrittura

## Reti ricorrenti
Basi: Stato nascosto, Sequenze, Srotolamento nel tempo, Memoria
Varianti: LSTM, GRU, Reti bidirezionali, Reti di Hopfield, Macchina di Boltzmann, Reservoir computing, Reti di Elman
Problemi: Scomparsa del gradiente, Dipendenze a lungo termine, Lentezza sequenziale
Usi: Traduzione, Riconoscimento vocale, Generazione di testo, Previsione di serie

## Transformer
Parti: Auto-attenzione, Attenzione a più teste, Codifica posizionale, Codificatore, Decodificatore, Rete feed-forward, Normalizzazione per strati, Attenzione incrociata
Meccanismo: Query chiave e valore, Punteggi di attenzione, Softmax, Connessioni residue
Modelli: BERT, GPT, T5, Vision Transformer
Efficienza: Finestra di contesto, Cache delle chiavi, Attenzione sparsa, Mistura di esperti, Attenzione latente a più teste, Codifica posizionale rotatoria

## Elaborazione del linguaggio naturale
Analisi: Tokenizzazione, Analisi grammaticale, Analisi sintattica, Riconoscimento di entità, Disambiguazione, Lemmatizzazione, Codifica a coppie di byte, Risoluzione delle coreferenze
Rappresentare le parole: Sacco di parole, TF-IDF, Vettori di parole, Word2vec, GloVe, FastText, N-grammi
Compiti: Analisi del sentimento, Riassunto automatico, Risposta a domande, Classificazione di testi, Modellazione degli argomenti, Estrazione di relazioni, Implicazione testuale
Dialogo: ELIZA, SHRDLU, Chatbot, Assistenti vocali

## Modelli linguistici di grandi dimensioni
Addestramento: Preaddestramento, Previsione del token successivo, Regolazione fine, Rinforzo da riscontri umani, Adattamento a basso rango, Regolazione sulle istruzioni, Ottimizzazione delle preferenze
Proprietà: Leggi di scala, Parametri, Finestra di contesto, Capacità emergenti
Uso: Prompt, Esempi nel contesto, Catena di ragionamento, Generazione aumentata dal recupero, Agenti
Limiti: Allucinazioni, Pregiudizi, Data di aggiornamento, Costo energetico, Adulazione, Collasso del modello, Pappagallo stocastico
Modelli: GPT, Claude, Gemini, Llama, ChatGPT, DeepSeek, Mistral, Qwen

## Traduzione automatica
Approcci: Traduzione a regole, Traduzione statistica, Traduzione neurale, Traduzione basata su esempi
Tecniche: Corpora paralleli, Allineamento delle parole, Codificatore-decodificatore, Attenzione, Retrotraduzione, Traduzione a zero esempi
Valutazione: BLEU, Valutazione umana, Post-editing, METEOR
Storia: Memorandum di Weaver, Esperimento Georgetown-IBM, Rapporto ALPAC, Google Traduttore

## Riconoscimento vocale
Segnale: Campionamento, Spettrogramma, Coefficienti cepstrali, Rumore di fondo
Modelli: Modelli di Markov nascosti, Modello acustico, Modello linguistico, Reti neurali, CTC
Compiti: Trascrizione, Riconoscimento del parlante, Parola di attivazione, Sottotitoli, Separazione dei parlanti
Direzione opposta: Sintesi vocale, Clonazione della voce, WaveNet
Misura: Tasso di errore sulle parole, Accenti, Vocabolario

## Visione artificiale
Elaborazione: Filtri, Rilevamento dei bordi, Segmentazione, Punti caratteristici, Trasformata di Hough, SIFT, Algoritmo di Canny
Spazio: Visione stereoscopica, Stima della profondità, Ricostruzione 3D, Flusso ottico, SLAM, Struttura dal movimento
Compiti: Rilevamento di oggetti, Tracciamento, Stima della posa, Riconoscimento ottico dei caratteri, Riconoscimento di azioni, OpenCV
Usi: Guida autonoma, Controllo di qualità, Immagini mediche, Videosorveglianza

## Riconoscimento di immagini
Compiti: Classificazione, Localizzazione, Segmentazione semantica, Didascalie automatiche, Ricerca di immagini per contenuto
Dati: ImageNet, MNIST, Etichettatura, Aumento dei dati, CIFAR-10
Volti: Rilevamento dei volti, Riconoscimento facciale, Autovolti, Riconoscimento delle espressioni
Problemi: Esempi avversari, Pregiudizi nei dati, Sorveglianza

## Generazione di immagini
Modelli: Reti generative avversarie, Autoencoder variazionali, Modelli di diffusione, Modelli autoregressivi, Flussi normalizzanti
Uso: Da testo a immagine, Da immagine a immagine, Riempimento, Trasferimento di stile, Generazione di video, Aumento della risoluzione
Strumenti: DALL-E, Midjourney, Stable Diffusion, Flux, Adobe Firefly
Questioni: Deepfake, Diritto d'autore, Filigrana, Dati di addestramento

## Modelli di diffusione
Processo: Aggiunta di rumore, Rimozione del rumore, Passi temporali, Programma del rumore, Score matching, Flow matching
Guida: Condizionamento sul testo, Guida senza classificatore, Prompt negativo, ControlNet
Architetture: U-Net, Diffusione latente, Diffusion Transformer, Autoencoder
Usi: Immagini, Video, Audio, Struttura delle proteine

## Allineamento
Problemi: Specificare gli obiettivi, Ricompensa aggirata, Generalizzazione errata, Inganno, Alignment faking, Ricerca di potere
Tecniche: Rinforzo da riscontri umani, IA costituzionale, Supervisione scalabile, Prove di attacco, Apprendimento dei valori, Dibattito tra modelli
Idee: Convergenza strumentale, Tesi dell'ortogonalità, Problema del controllo, Correggibilità
Governo: Valutazioni di sicurezza, Regolamentazione, Trasparenza

## Interpretabilità
Domande: Modelli a scatola nera, Spiegazione locale, Spiegazione globale, Fiducia
Metodi: Importanza delle caratteristiche, Valori di Shapley, LIME, Mappe di salienza, Controfattuali
Dentro la rete: Interpretabilità meccanicistica, Circuiti, Sovrapposizione, Autoencoder sparsi, Sonde lineari, Neuroni polisemantici
Modelli chiari: Alberi di decisione, Regressione lineare, Regole

## Etica dell'intelligenza artificiale
Equità: Pregiudizi algoritmici, Discriminazione, Rappresentatività dei dati, Metriche di equità
Persone e diritti: Privacy, Consenso, Sorveglianza, Diritto alla spiegazione
Società: Lavoro e automazione, Disinformazione, Concentrazione di potere, Impatto ambientale, Deepfake
Responsabilità: Armi autonome, Incidenti, Regolamento europeo sull'IA, Supervisione umana, Etica delle macchine, Benessere dell'IA

## Test di Turing
Gioco: Gioco dell'imitazione, Giudice, Conversazione scritta, Inganno
Obiezioni: Stanza cinese, Obiezione di Lady Lovelace, Coscienza, Comportamento e comprensione
Programmi: ELIZA, PARRY, Eugene Goostman, Modelli linguistici
Alternative: Schemi di Winograd, CAPTCHA, Premio Loebner, Test di Turing totale

## Intelligenza artificiale generale
Definizioni: IA ristretta, IA generale, Superintelligenza, IA forte e debole
Strade: Aumento di scala, Architetture cognitive, Emulazione del cervello, Apprendimento continuo
Misure: Test di riferimento, ARC, Capacità di trasferimento
Scenari: Esplosione dell'intelligenza, Singolarità tecnologica, Rischio esistenziale, Automazione della ricerca, Massimizzatore di graffette, Transumanesimo

## Storia dell'intelligenza artificiale
Origini: Conferenza di Dartmouth, Computing Machinery and Intelligence, Logic Theorist, Cibernetica, General Problem Solver
IA simbolica: Approccio simbolico, Micromondi, Shakey, Macchine Lisp, Quinta generazione
Inverni e critiche: Inverno dell'IA, Rapporto Lighthill, Perceptrons, Paradosso di Moravec, Effetto IA
Sfide vinte: Deep Blue contro Kasparov, Watson, AlphaGo contro Lee Sedol, DARPA Grand Challenge
Era dell'apprendimento profondo: Connessionismo, Svolta di AlexNet, Attention Is All You Need, Intelligenza artificiale generativa, Boom dell'IA

## Calcolo evolutivo
Algoritmi evolutivi: Algoritmi genetici, Programmazione genetica, Strategie evolutive, Evoluzione differenziale, Neuroevoluzione
Operatori: Cromosoma, Funzione di fitness, Selezione, Incrocio, Mutazione
Intelligenza di sciame: Colonia di formiche, Sciame di particelle, Boids
Ispirati alla natura: Ricottura simulata, Sistemi immunitari artificiali, Vita artificiale

## Modelli probabilistici
Modelli grafici: Reti bayesiane, Campi casuali di Markov, Campi casuali condizionali, Modelli di Markov nascosti, Grafi di fattori
Inferenza: Inferenza variazionale, Catene di Markov Monte Carlo, Campionamento di Gibbs, Propagazione delle credenze, Filtro particellare
Apprendere i parametri: Algoritmo EM, Massima verosimiglianza, Massimo a posteriori
Funzioni e decisioni: Processi gaussiani, Ottimizzazione bayesiana, Problema del bandito, Programmazione probabilistica

## Sistemi di raccomandazione
Metodi: Filtro collaborativo, Raccomandazione basata sui contenuti, Fattorizzazione di matrici, Metodo elemento per elemento
Problemi: Partenza a freddo, Bolla di filtraggio, Privacy differenziale
Valutare l'ordinamento: Apprendere a ordinare, Guadagno cumulativo scontato, Rango reciproco medio
Casi: Premio Netflix, MovieLens, Feed algoritmico

## Apprendimento profondo
Architetture: Reti neurali su grafi, Modelli a spazio degli stati, Autoencoder, Reti siamesi, Reti a impulsi, Campi di radianza neurali
Addestrare: Apprendimento per trasferimento, Modelli fondazionali, Normalizzazione per strati, Ottimizzazione degli iperparametri, Ricerca di architetture neurali, Dati sintetici
Addestrare in grande: Parallelismo dei dati, Precisione mista, Apprendimento federato, TPU
Strumenti: PyTorch, TensorFlow, JAX, Keras, Hugging Face, Differenziazione automatica
Scienza: AlphaFold, Previsioni meteorologiche con l'IA, Reti informate dalla fisica, Operatori neurali, Dimostrazione di teoremi con l'IA

## Generazione aumentata dal recupero
Preparare i documenti: Suddivisione in blocchi, Rappresentazioni di frasi, Database vettoriale, Estrazione dell'informazione
Trovare i passaggi: Ricerca semantica, Somiglianza del coseno, Vicini più prossimi approssimati, Grafo HNSW, BM25, Riordinamento dei risultati
Comporre la risposta: Ancoraggio alle fonti, Citazione delle fonti, Finestra di contesto
Varianti: Recupero su grafi di conoscenza, Recupero con agenti, Ricerca approfondita

## Agenti IA
Componenti: Uso di strumenti, Memoria a lungo termine, Pianificazione dei passi, Ragionare e agire
Protocolli: Model Context Protocol, Agent2Agent, Chiamata di funzioni
Organizzazione: Sistemi multiagente, Orchestrazione, Human in the loop, LangChain
Usi: Programmazione con agenti, Vibe coding, Uso del computer, Browser con IA, Claude Code
Rischi: Iniezione di prompt, Privilegio minimo, Isolamento in sandbox

## Inferenza dei modelli linguistici
Scegliere il token: Temperatura, Ricerca golosa, Ricerca a fascio, Campionamento top-k, Campionamento top-p, Output strutturato
Modelli più leggeri: Quantizzazione, Distillazione della conoscenza, Potatura dei pesi, Modelli linguistici piccoli
Accelerare: Decodifica speculativa, Cache delle chiavi, Batching continuo, FlashAttention
Programmi: vLLM, llama.cpp, Ollama, ONNX
Ragionare durante la risposta: Modelli di ragionamento, Catena di ragionamento, Calcolo in fase di risposta, Autoconsistenza

## Valutazione dei modelli linguistici
Misure: Perplessità, BLEU, ROUGE, Calibrazione
Conoscenze e ragionamento: MMLU, Humanity's Last Exam, GLUE, ARC-AGI, GSM8K
Codice e compiti lunghi: HumanEval, SWE-bench, Orizzonte temporale dei compiti
Giudizi: Confronto a coppie, LMArena, Sistema Elo, LLM come giudice
Problemi: Contaminazione dei dati, Saturazione dei benchmark, Legge di Goodhart

## Modelli multimodali
Immagini e testo: CLIP, Modelli visione-linguaggio, Domande sulle immagini, Comprensione dei documenti
Video: Da testo a video, Sora, Veo
Suono: Whisper, Generazione di musica, Suno, Dialogo vocale in tempo reale
Mondo fisico: Modelli visione-linguaggio-azione, Modelli del mondo, Generazione di modelli 3D

## Attacchi ai modelli
Ingannare il modello: Esempi avversari, Attacco FGSM, Attacchi di evasione
Colpire i dati: Avvelenamento dei dati, Backdoor, Inferenza di appartenenza, Estrazione del modello
Modelli linguistici: Iniezione di prompt, Aggiramento dei blocchi, Fuga del prompt di sistema
Difese: Addestramento avversario, Privacy differenziale, Prove di attacco, Filtri di sicurezza

## Regolamentazione dell'IA
Leggi: Regolamento europeo sull'IA, Norme cinesi sull'IA generativa, Leggi statunitensi, Convenzione quadro sull'IA
Regolamento europeo: Pratiche vietate, Sistemi ad alto rischio, Modelli per finalità generali, Obblighi di trasparenza
Vertici e istituti: Vertice di Bletchley, Vertice di Parigi, Istituti per la sicurezza dell'IA, Principi OCSE sull'IA
Questioni aperte: Diritto d'autore, Responsabilità per danni, Modelli aperti, Lettera sulla moratoria
