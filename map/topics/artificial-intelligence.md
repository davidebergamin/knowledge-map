# Artificial intelligence

## Intelligent agents
Structure: Sensors, Actuators, Environment, Utility function
Types: Reflex agent, Model-based agent, Goal-based agent, Learning agent
Environments: Observable, Partially observable, Deterministic, Stochastic
Multiple agents: Multi-agent systems, Cooperation, Negotiation, Swarm intelligence, Game theory, BDI model
Applications: Language model agents, Tool use, Virtual assistants, Autonomous driving

## State space search
Basics: Initial state, Goal state, Actions, Search tree
Uninformed: Breadth-first search, Depth-first search, Iterative deepening, Uniform cost
Informed: Heuristic, A*, Greedy search, Hill climbing, Tabu search, Beam search
Games: Minimax, Alpha–beta pruning, Monte Carlo tree search, Deep Blue, AlphaGo, Computer chess, Stockfish
Constraints: Constraint satisfaction, Backtracking, Constraint propagation, Eight queens puzzle

## Knowledge representation
Forms: Semantic networks, Frames, Rules, Description logic
Ontologies: Ontology, Taxonomy, Knowledge graph, Semantic Web, Cyc, Wikidata, OWL, RDF
Reasoning: Inference, Non-monotonic reasoning, Temporal reasoning, Unification, Case-based reasoning, Automated theorem proving, Neuro-symbolic AI
Uncertainty: Bayesian networks, Fuzzy logic, Certainty factors
Problems: Common sense, Frame problem, Knowledge acquisition

## Expert systems
Parts: Knowledge base, Inference engine, Interface, Explanation module
Inference: Forward chaining, Backward chaining, If-then rules, Rete algorithm
Examples: DENDRAL, MYCIN, XCON, Prolog
Limits: Knowledge acquisition, Brittleness, Rule maintenance, AI winter

## Automated planning
Basics: Actions, Preconditions, Effects, Goals
Methods: STRIPS, Hierarchical planning, Partial-order planning, Planning graph, PDDL, Planning as satisfiability
Uncertainty: Markov decision processes, Conditional planning, Replanning
Uses: Robotics, Logistics, Space missions, Motion planning

## Supervised learning
Basics: Labeled examples, Features, Training set, Test set
Tasks: Classification, Regression, Ranking
Algorithms: Logistic regression, Support vector machine, K-nearest neighbors, Naive Bayes classifier, Neural networks
Evaluation: Accuracy, Precision and recall, Confusion matrix, ROC curve, Cross-validation, F1 score
Theory: Loss function, Gradient descent, VC dimension, PAC learning, Kernel methods, Empirical risk minimization
Variants: Semi-supervised learning, Active learning, Few-shot learning, Multi-task learning

## Unsupervised learning
Clustering: K-means clustering, Hierarchical clustering, DBSCAN, Gaussian mixtures, Spectral clustering, OPTICS
Dimensionality reduction: Principal component analysis, T-SNE, UMAP, Autoencoder, Independent component analysis, Manifold learning
Other tasks: Anomaly detection, Density estimation, Association rule learning
Representations: Self-supervised learning, Contrastive learning, Self-organizing maps

## Reinforcement learning
Basics: Agent, Environment, Reward, State, Action
Concepts: Policy, Value function, Bellman equation, Exploration and exploitation
Algorithms: Q-learning, Temporal differences, Policy gradient, Actor-critic methods, SARSA, Deep Q-learning, PPO
Successes: TD-Gammon, Atari games, AlphaGo, AlphaZero, AlphaStar, OpenAI Five
Extensions: Imitation learning, Human feedback, Reward shaping, Multi-agent reinforcement learning, Inverse reinforcement learning

## Decision trees
Structure: Decision node, Branch, Leaf, Depth
Building: Information gain, Gini impurity, Entropy, Pruning
Algorithms: ID3, C4.5, CART
Tree ensembles: Random forests, Bagging, Boosting, AdaBoost, Gradient boosting, XGBoost, LightGBM

## Overfitting
Causes: Too many parameters, Too little data, Noise, Data leakage
Diagnosis: Training error, Generalization error, Learning curve, Validation set
Remedies: Regularization, Dropout, Early stopping, Data augmentation, Cross-validation, Ridge regression, Lasso
Theory: Bias and variance, Underfitting, Double descent, Occam's razor, Grokking, No free lunch theorems

## Perceptron
Parts: Inputs, Weights, Threshold, Activation function
Origins: McCulloch-Pitts neuron, Hebb's rule, Mark I Perceptron
Learning: Update rule, Learning rate, Convergence
Limits: Linear separability, XOR problem, AI winter
Developments: Multilayer perceptron, Universal approximation theorem, ADALINE

## Backpropagation
Basics: Loss function, Gradient, Chain rule, Computational graph
Steps: Forward pass, Backward pass, Weight update, Epoch
Optimizers: Stochastic gradient descent, Momentum, Adam, Mini-batches, RMSprop, Learning rate schedule
Problems: Vanishing gradient, Exploding gradient, Local minima, Weight initialization
Remedies: ReLU, Batch normalization, Residual connections, Gradient clipping

## Convolutional networks
Parts: Convolution, Filter, Feature map, Pooling, Fully connected layer, Stride
Ideas: Weight sharing, Receptive field, Translation invariance, Feature hierarchy
Models: Neocognitron, LeNet, AlexNet, VGG, ResNet, Inception, YOLO
Uses: Image recognition, Segmentation, Medical images, Handwriting recognition

## Recurrent networks
Basics: Hidden state, Sequences, Unrolling in time, Memory
Variants: LSTM, GRU, Bidirectional networks, Hopfield networks, Boltzmann machine, Reservoir computing, Elman networks
Problems: Vanishing gradient, Long-term dependencies, Sequential slowness
Uses: Translation, Speech recognition, Text generation, Time series forecasting

## Transformer
Parts: Self-attention, Multi-head attention, Positional encoding, Encoder, Decoder, Feed-forward network, Layer normalization, Cross-attention
Mechanism: Query key and value, Attention scores, Softmax, Residual connections
Models: BERT, GPT, T5, Vision Transformer
Efficiency: Context window, Key-value cache, Sparse attention, Mixture of experts, Multi-head latent attention, Rotary position embedding

## Natural language processing
Analysis: Tokenization, Part-of-speech tagging, Parsing, Entity recognition, Word-sense disambiguation, Lemmatization, Byte-pair encoding, Coreference resolution
Word representation: Bag of words, TF-IDF, Word vectors, Word2Vec, GloVe, FastText, N-grams
Tasks: Sentiment analysis, Automatic summarization, Question answering, Text classification, Topic modelling, Relation extraction, Textual entailment
Dialogue: ELIZA, SHRDLU, Chatbot, Voice assistants

## Large language models
Training: Pretraining, Next-token prediction, Fine-tuning, Learning from human feedback, Low-rank adaptation, Instruction tuning, Direct preference optimization
Properties: Scaling laws, Parameters, Context window, Emergent abilities
Usage: Prompts, In-context examples, Chain of thought, Retrieval-augmented generation, Agents
Limits: Hallucinations, Biases, Knowledge cutoff, Energy cost, Sycophancy, Model collapse, Stochastic parrot
Models: GPT, Claude, Gemini, Llama, ChatGPT, DeepSeek, Mistral, Qwen

## Machine translation
Approaches: Rule-based translation, Statistical translation, Neural translation, Example-based translation
Techniques: Parallel corpora, Word alignment, Encoder-decoder, Attention, Back-translation, Zero-shot translation
Evaluation: BLEU, Human evaluation, Post-editing, METEOR
History: Weaver memorandum, Georgetown-IBM experiment, ALPAC report, Google Translate

## Speech recognition
Signal: Sampling, Spectrogram, Cepstral coefficients, Background noise
Models: Hidden Markov models, Acoustic model, Language model, Neural networks, CTC
Tasks: Transcription, Speaker recognition, Wake word, Captions, Speaker diarisation
Opposite direction: Speech synthesis, Voice cloning, WaveNet
Measurement: Word error rate, Accents, Vocabulary

## Computer vision
Processing: Filters, Edge detection, Segmentation, Keypoints, Hough transform, SIFT, Canny edge detector
Space: Stereo vision, Depth estimation, 3D reconstruction, Optical flow, SLAM, Structure from motion
Tasks: Object detection, Tracking, Pose estimation, Optical character recognition, Action recognition, OpenCV
Uses: Self-driving, Quality control, Medical imaging, Video surveillance

## Image recognition
Tasks: Classification, Localization, Semantic segmentation, Image captioning, Content-based image retrieval
Data: ImageNet, MNIST, Labeling, Data augmentation, CIFAR-10
Faces: Face detection, Facial recognition, Eigenfaces, Expression recognition
Problems: Adversarial examples, Data bias, Surveillance

## Image generation
Models: Generative adversarial networks, Variational autoencoders, Diffusion models, Autoregressive models, Normalizing flows
Usage: Text-to-image, Image-to-image, Inpainting, Style transfer, Video generation, Super-resolution
Tools: DALL-E, Midjourney, Stable Diffusion, Flux, Adobe Firefly
Issues: Deepfake, Copyright, Watermarking, Training data

## Diffusion models
Process: Adding noise, Denoising, Time steps, Noise schedule, Score matching, Flow matching
Guidance: Text conditioning, Classifier-free guidance, Negative prompt, ControlNet
Architectures: U-Net, Latent diffusion, Diffusion transformer, Autoencoder
Uses: Images, Video, Audio, Protein structure

## Alignment
Problems: Goal specification, Reward hacking, Goal misgeneralization, Deception, Alignment faking, Power seeking
Techniques: Learning from human feedback, Constitutional AI, Scalable oversight, Red teaming, Value learning, Debate between models
Ideas: Instrumental convergence, Orthogonality thesis, Control problem, Corrigibility
Governance: Safety evaluations, Regulation, Transparency

## Interpretability
Questions: Black box models, Local explanation, Global explanation, Trust
Methods: Feature importance, Shapley values, LIME, Saliency maps, Counterfactual explanations
Inside the network: Mechanistic interpretability, Circuits, Superposition, Sparse autoencoders, Linear probes, Polysemantic neurons
Transparent models: Decision trees, Linear regression, Rules

## Ethics of artificial intelligence
Fairness: Algorithmic bias, Discrimination, Data representativeness, Fairness metrics
People and rights: Privacy, Consent, Surveillance, Right to explanation
Society: Work and automation, Disinformation, Concentration of power, Environmental impact, Deepfakes
Accountability: Autonomous weapons, Incidents, EU AI Act, Human oversight, Machine ethics, AI welfare

## Turing test
Game: Imitation game, Interrogator, Written conversation, Deception
Objections: Chinese room, Lady Lovelace's objection, Consciousness, Behavior and understanding
Programs: ELIZA, PARRY, Eugene Goostman, Language models
Alternatives: Winograd schemas, CAPTCHA, Loebner Prize, Total Turing test

## Artificial general intelligence
Definitions: Narrow AI, General AI, Superintelligence, Strong and weak AI
Paths: Scaling, Cognitive architectures, Brain emulation, Continual learning
Measures: Benchmarks, ARC, Transfer ability
Scenarios: Intelligence explosion, Technological singularity, Existential risk, Research automation, Paperclip maximizer, Transhumanism

## History of artificial intelligence
Origins: Dartmouth workshop, Computing Machinery and Intelligence, Logic Theorist, Cybernetics, General Problem Solver
Symbolic AI: Symbolic approach, Microworlds, Shakey, Lisp machines, Fifth Generation
Winters and criticism: AI winter, Lighthill report, Perceptrons, Moravec's paradox, AI effect
Milestone matches: Deep Blue versus Kasparov, Watson, AlphaGo versus Lee Sedol, DARPA Grand Challenge
Deep learning era: Connectionism, AlexNet breakthrough, Attention Is All You Need, Generative AI, AI boom

## Evolutionary computation
Evolutionary algorithms: Genetic algorithms, Genetic programming, Evolution strategies, Differential evolution, Neuroevolution
Operators: Chromosome, Fitness function, Selection, Crossover, Mutation
Swarm intelligence: Ant colony optimization, Particle swarm optimization, Boids
Nature-inspired: Simulated annealing, Artificial immune systems, Artificial life

## Probabilistic models
Graphical models: Bayesian networks, Markov random fields, Conditional random fields, Hidden Markov models, Factor graphs
Inference: Variational inference, Markov chain Monte Carlo, Gibbs sampling, Belief propagation, Particle filter
Learning parameters: EM algorithm, Maximum likelihood, Maximum a posteriori
Functions and decisions: Gaussian processes, Bayesian optimization, Multi-armed bandit, Probabilistic programming

## Recommender systems
Methods: Collaborative filtering, Content-based recommendation, Matrix factorization, Item-item filtering
Problems: Cold start, Filter bubble, Differential privacy
Ranking evaluation: Learning to rank, Discounted cumulative gain, Mean reciprocal rank
Cases: Netflix Prize, MovieLens, Algorithmic feed

## Deep learning
Architectures: Graph neural networks, State space models, Autoencoder, Siamese networks, Spiking networks, Neural radiance fields
Training: Transfer learning, Foundation models, Layer normalization, Hyperparameter optimization, Neural architecture search, Synthetic data
Training at scale: Data parallelism, Mixed precision, Federated learning, TPU
Tools: PyTorch, TensorFlow, JAX, Keras, Hugging Face, Automatic differentiation
Science: AlphaFold, AI weather forecasting, Physics-informed networks, Neural operators, AI theorem proving

## Retrieval-augmented generation
Preparing documents: Chunking, Sentence embeddings, Vector database, Information extraction
Finding passages: Semantic search, Cosine similarity, Approximate nearest neighbours, HNSW graph, BM25, Reranking
Composing the answer: Grounding, Source citation, Context window
Variants: Knowledge graph retrieval, Agentic retrieval, Deep research

## AI agents
Components: Tool use, Long-term memory, Step planning, Reasoning and acting
Protocols: Model Context Protocol, Agent2Agent, Function calling
Organization: Multi-agent systems, Orchestration, Human in the loop, LangChain
Uses: Agentic coding, Vibe coding, Computer use, AI browsers, Claude Code
Risks: Prompt injection, Least privilege, Sandboxing

## Language model inference
Choosing the token: Temperature, Greedy decoding, Beam search, Top-k sampling, Top-p sampling, Structured output
Lighter models: Quantization, Knowledge distillation, Weight pruning, Small language models
Speeding up: Speculative decoding, Key-value cache, Continuous batching, FlashAttention
Software: vLLM, llama.cpp, Ollama, ONNX
Test-time reasoning: Reasoning models, Chain of thought, Test-time compute, Self-consistency

## Language model evaluation
Measures: Perplexity, BLEU, ROUGE, Calibration
Knowledge and reasoning: MMLU, Humanity's Last Exam, GLUE, ARC-AGI, GSM8K
Code and long tasks: HumanEval, SWE-bench, Task time horizon
Judgements: Pairwise comparison, LMArena, Elo rating system, LLM as a judge
Problems: Data contamination, Benchmark saturation, Goodhart's law

## Multimodal models
Images and text: CLIP, Vision-language models, Visual question answering, Document understanding
Video: Text-to-video, Sora, Veo
Sound: Whisper, Music generation, Suno, Real-time voice dialogue
Physical world: Vision-language-action models, World models, 3D model generation

## Attacks on models
Fooling the model: Adversarial examples, Fast gradient sign method, Evasion attacks
Targeting the data: Data poisoning, Backdoors, Membership inference, Model extraction
Language models: Prompt injection, Jailbreaking, System prompt leakage
Defences: Adversarial training, Differential privacy, Red teaming, Guardrails

## Regulation of AI
Laws: EU AI Act, Chinese generative AI measures, United States laws, Framework Convention on AI
European regulation: Prohibited practices, High-risk systems, General-purpose models, Transparency obligations
Summits and institutes: Bletchley summit, Paris summit, AI safety institutes, OECD AI Principles
Open questions: Copyright, Liability for harm, Open models, Pause letter
