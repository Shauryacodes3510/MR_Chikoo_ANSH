import { Question } from '../typesLandingTest';

export const AI_TEST_QUESTIONS: Question[] = [
  {
    id: 1,
    category: 'AI Basics',
    categoryEmoji: '🤖',
    question: 'How does Artificial Intelligence actually learn compared to traditional computer software?',
    options: [
      'It follows strict, hardcoded if/else rules written by humans for every single case.',
      'It finds statistical patterns in examples and learns to make predictions on new data.',
      'It stores every webpage on the internet in memory and searches text like Ctrl+F.',
      'It develops human feelings and consciousness after running for 100 hours.'
    ],
    correctIndex: 1,
    explanation: 'Traditional software follows pre-written if/else instructions. AI learns mathematical patterns from data to recognize things it has never seen before!',
    chikuRemark: 'Spot on! AI is all about learning patterns from data 🎯',
    hint: 'Think about how you learned to recognize cats without someone listing 5,000 rules about whiskers.'
  },
  {
    id: 2,
    category: 'Data & Inputs',
    categoryEmoji: '📊',
    question: 'If you train an AI model on low-quality, biased, or messy data, what usually happens?',
    options: [
      'The AI automatically fixes the data errors through magic neural filters.',
      'The AI will produce inaccurate, biased, and unreliable predictions ("Garbage In, Garbage Out").',
      'The model converts into a superintelligence because hard data makes it smarter.',
      'Nothing happens; modern AI ignores all data quality issues completely.'
    ],
    correctIndex: 1,
    explanation: '"Garbage In, Garbage Out!" AI reflects the data it learns from. High-quality, balanced datasets are the real secret sauce behind great models.',
    chikuRemark: 'Bingo! Data is the food that shapes your AI 🥗',
    hint: 'If you feed a chef spoiled ingredients, can they make a 5-star meal?'
  },
  {
    id: 3,
    category: 'AI Models',
    categoryEmoji: '🧠',
    question: 'What is a "Neural Network" in modern AI?',
    options: [
      'A literal biological brain transplanted into a server computer.',
      'A network of interconnected mathematical layers that process and transform input signals.',
      'A Wi-Fi router specifically designed for robots.',
      'A software virus that connects social media accounts.'
    ],
    correctIndex: 1,
    explanation: 'Artificial Neural Networks are layers of mathematical equations loosely inspired by biological neurons that pass weighted signals forward.',
    chikuRemark: 'Math power unlocked! Layers of weights doing the heavy lifting ⚡',
    hint: 'It’s a computational structure with input layers, hidden layers, and output layers.'
  },
  {
    id: 4,
    category: 'Generative AI & LLMs',
    categoryEmoji: '✨',
    question: 'How do Large Language Models (like ChatGPT or Gemini) generate text?',
    options: [
      'By copying and pasting pre-written paragraphs directly from Google search results.',
      'By predicting the most probable next "token" (word or sub-word piece) based on context.',
      'By translating English into Morse code and back again.',
      'By asking humans in a call center to type the answer in real time.'
    ],
    correctIndex: 1,
    explanation: 'LLMs are master probability engines! Given previous words, they calculate the probability of what token should come next.',
    chikuRemark: 'Next token prediction wizardry! You understand GenAI ✨',
    hint: 'Think of supercharged autocomplete that understands deep context and relationships.'
  },
  {
    id: 5,
    category: 'Generative AI & LLMs',
    categoryEmoji: '✨',
    question: 'What is a "Token" in the context of Large Language Models?',
    options: [
      'A cryptocurrency coin you must pay per query.',
      'A chunk of characters or sub-word (typically ~4 characters in English) used as the basic unit of text.',
      'A physical keycard needed to access an AI server room.',
      'An achievement badge awarded by gaming websites.'
    ],
    correctIndex: 1,
    explanation: 'AI models do not read full letters or full books at once—they break text down into tokens (roughly 3-4 letters or part of a word).',
    chikuRemark: 'Tokens are the building blocks of LLM language! 🧩',
    hint: 'The word "unbelievable" might be split into 3 chunks: "un", "believ", "able".'
  },
  {
    id: 6,
    category: 'AI Ethics & Hallucinations',
    categoryEmoji: '🔍',
    question: 'When an AI model generates false information with absolute confidence, this is called:',
    options: [
      'A buffer overflow glitch.',
      'An AI Hallucination.',
      'A quantum entanglement slip.',
      'An intentional robot prank.'
    ],
    correctIndex: 1,
    explanation: 'An "AI Hallucination" happens when a model generates plausible-sounding but factually incorrect or fabricated answers because it aims for fluent language.',
    chikuRemark: 'Always double-check AI facts! Hallucinations sound very convincing 🧐',
    hint: 'It sounds confident and real, but the facts are entirely made up.'
  },
  {
    id: 7,
    category: 'Training & Learning',
    categoryEmoji: '⚡',
    question: 'What is "Overfitting" in machine learning?',
    options: [
      'When an AI model runs so fast that the computer physically overheats.',
      'When a model memorizes the training data too specifically and fails to generalize to new, unseen examples.',
      'When an AI model gets too big to fit onto a USB flash drive.',
      'When you give an AI model more than 100 questions in a single day.'
    ],
    correctIndex: 1,
    explanation: 'Overfitting is like memorizing the exact answers to a practice exam without understanding the concepts—you fail when the real exam has new questions!',
    chikuRemark: 'Great conceptual catch! Generalization is the true goal 🎯',
    hint: 'Think of someone who memorized practice test answers word-for-word.'
  },
  {
    id: 8,
    category: 'Predictions & Probabilities',
    categoryEmoji: '🔮',
    question: 'Which of the following is an example of a "Classification" task in AI?',
    options: [
      'Predicting whether an incoming email is "Spam" or "Not Spam".',
      'Generating a 4K digital painting of a sunset on Mars.',
      'Calculating 25 + 47 using a basic calculator chip.',
      'Playing audio through your headphones.'
    ],
    correctIndex: 0,
    explanation: 'Classification assigns an input into one of several distinct predefined categories (e.g. Spam vs Not Spam, Cat vs Dog).',
    chikuRemark: 'Spam filters are classic classification in action! 📬',
    hint: 'Putting things into categorical buckets is classification.'
  },
  {
    id: 9,
    category: 'Generative AI & LLMs',
    categoryEmoji: '✨',
    question: 'What is "Prompt Engineering"?',
    options: [
      'Writing Python assembly drivers for graphics cards.',
      'Crafting clear, structured instructions and context to guide an AI to produce better outputs.',
      'Fixing the physical power cord of an AI data center.',
      'Repairing the prompt button on a microwave.'
    ],
    correctIndex: 1,
    explanation: 'Prompt engineering is the craft of structuring questions, roles, constraints, and examples so the model understands exactly what output you want.',
    chikuRemark: 'Your prompts are your superpowers when working with AI 🪄',
    hint: 'Better instructions = dramatically better answers.'
  },
  {
    id: 10,
    category: 'AI Models',
    categoryEmoji: '🧠',
    question: 'What is "Computer Vision" used for?',
    options: [
      'Allowing computers to analyze, interpret, and understand visual information from digital images or video.',
      'Making computer monitors 50% brighter for gaming.',
      'Cleaning dust off of camera lenses using software.',
      'Allowing robots to read human minds through eye contact.'
    ],
    correctIndex: 0,
    explanation: 'Computer Vision lets algorithms recognize objects, faces, road lanes for self-driving cars, and medical scans from image pixels.',
    chikuRemark: 'Computer vision gives machines the power to "see" and interpret pixels 👁️',
    hint: 'Think of self-driving cars recognizing stop signs and pedestrians.'
  },
  {
    id: 11,
    category: 'Training & Learning',
    categoryEmoji: '⚡',
    question: 'What is "Fine-Tuning" an AI model?',
    options: [
      'Cleaning the cooling fans on the server rack.',
      'Taking a pre-trained base model and training it further on a specific dataset for a specialized task.',
      'Turning up the volume of the text-to-speech speaker.',
      'Deleting the model and writing the code again from scratch.'
    ],
    correctIndex: 1,
    explanation: 'Fine-tuning customizes a giant general model (which already understands language) to excel at medical coding, legal analysis, or your custom tone.',
    chikuRemark: 'Specializing a smart base model for specific superpowers! 🚀',
    hint: 'Like teaching an already fluent English speaker medical terminology.'
  },
  {
    id: 12,
    category: 'Generative AI & LLMs',
    categoryEmoji: '✨',
    question: 'What does "RAG" (Retrieval-Augmented Generation) do for an AI model?',
    options: [
      'It pulls relevant, up-to-date facts from custom documents or databases to ground the AI’s answer in truth.',
      'It slows down the model so users don’t get overwhelmed.',
      'It turns all AI answers into rhyming poems.',
      'It deletes the user prompt after 30 seconds.'
    ],
    correctIndex: 0,
    explanation: 'RAG gives the AI an "open book" test! It fetches real reference documents first, then instructs the LLM to answer using those exact facts.',
    chikuRemark: 'RAG is how modern apps stop AI from making stuff up! 📚',
    hint: 'Think of letting the AI search your private textbook before writing its answer.'
  },
  {
    id: 13,
    category: 'Data & Inputs',
    categoryEmoji: '📊',
    question: 'What are "Vector Embeddings" in AI?',
    options: [
      'Physical stickers placed on AI servers.',
      'Numerical lists of coordinates that represent the semantic meaning and similarity of words or concepts.',
      'A font style used exclusively for math formulas.',
      'A battery pack that powers drones.'
    ],
    correctIndex: 1,
    explanation: 'Vector embeddings turn text or images into high-dimensional numbers where words with similar meanings (like "king" and "queen") sit close together in vector space.',
    chikuRemark: 'Math where words turn into geometry! You are crushing this 📐',
    hint: 'Similar concepts have coordinates that are geometrically close.'
  },
  {
    id: 14,
    category: 'Training & Learning',
    categoryEmoji: '⚡',
    question: 'What is "RLHF" (Reinforcement Learning from Human Feedback)?',
    options: [
      'Using human ratings and preferences to align AI behavior so it is helpful, honest, and harmless.',
      'Having humans manually write all code for the AI every weekend.',
      'A method to punish computers with electric shocks.',
      'An online gaming tournament for robots.'
    ],
    correctIndex: 0,
    explanation: 'RLHF is how raw text predictors become polite, helpful assistants like ChatGPT by learning which answers humans prefer.',
    chikuRemark: 'Human feedback turns raw text predictors into helpful teammates 🤝',
    hint: 'How models learn to be helpful and polite rather than wild and unfiltered.'
  },
  {
    id: 15,
    category: 'AI Ethics & Hallucinations',
    categoryEmoji: '🤖',
    question: 'What is the golden rule for using AI as a student or professional builder?',
    options: [
      'Blindly trust everything the AI writes without checking.',
      'Use AI as a superpowered thinking partner, but always verify facts, think critically, and add your own judgment.',
      'Never use AI because computers will never be useful.',
      'Let AI take all your exams while you sleep.'
    ],
    correctIndex: 1,
    explanation: 'The greatest AI creators use AI to brainstorm, code, and learn faster, but always apply their own human taste, critical thinking, and verification!',
    chikuRemark: 'YOU ARE AN AI CHAMPION! That is the builder mindset 🔥',
    hint: 'AI is a co-pilot, you are the pilot in command.'
  }
];
