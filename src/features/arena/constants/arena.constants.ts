import { ArenaQuestion, RivalProfile, VehicleBooster } from '../types/arena.types';

export const MAX_SCORE = 1000;
export const RACE_TARGET_DISTANCE = 1000; // 1,000 meters to finish line
export const QUESTION_TIME_SECONDS = 15;
export const FAST_ANSWER_THRESHOLD = 5; // < 5s is Fast Answer -> HYPER BOOST!
export const COUNTDOWN_SECONDS = 3;
export const MIN_PLAYERS = 2;

export const RIVAL_PROFILES: RivalProfile[] = [
  // ── Easy ────────────────────────────────────────────────
  {
    id: 'rival_pip_byte',
    name: 'Jadoo',
    title: 'Chikoo ki smart watch',
    avatar: '⌚',
    image: '/arena/bots/jadoo.webp',
    difficulty: 'easy',
    vehicleName: 'Beep Buggy',
    colorTheme: '#22d3ee',
    topSpeed: 420,
    botBaseSpeed: 120,
    rating: 250,
    quotes: {
      intro: 'Beep beep! Chalo saath mein seekhte hain aur race karte hain!',
      overtake: ['⌚ Beep beep, main aage!', '✨ Ek sahi jawab mila!', '🌱 Dheere dheere, pakka pakka!'],
      overtaken: ['😮 Wah, tum toh fast ho!', '⌚ Ruko, mera wait karo!', '🎉 Mast jawab!'],
      victory: 'Yay, main jeet gaya! Ek aur race?',
      defeat: 'Tum kamaal ho! Maine tumse bahut seekha!'
    }
  },
  {
    id: 'rival_nova_bot',
    name: 'Minkuu',
    title: 'Chikoo ka fox dost',
    avatar: '🦊',
    image: '/arena/bots/minkuu.webp',
    difficulty: 'easy',
    vehicleName: 'Leaf Racer',
    colorTheme: '#fb923c',
    topSpeed: 460,
    botBaseSpeed: 140,
    rating: 400,
    quotes: {
      intro: 'Hehe! Dekhte hain kaun zyada smart hai!',
      overtake: ['🦊 Pakdo toh jaanein!', '💨 Fox speed!', '😜 Main aage nikla!'],
      overtaken: ['😲 Arre, kaise?!', '🦊 Achha move tha!', '🔥 Tum toh tez ho!'],
      victory: 'Minkuu jeet gaya! Hehe!',
      defeat: 'Wah dost, tum jeet gaye!'
    }
  },
  // ── Medium ──────────────────────────────────────────────
  {
    id: 'rival_vector_x',
    name: 'Chikoo',
    title: 'AI explorer otter',
    avatar: '🦦',
    image: '/arena/bots/chikoo.webp',
    difficulty: 'medium',
    vehicleName: 'Otter Zoom',
    colorTheme: '#3b82f6',
    topSpeed: 540,
    botBaseSpeed: 165,
    rating: 900,
    quotes: {
      intro: 'Chalo dost, dekhte hain AI kitna aata hai!',
      overtake: ['🦦 Chikoo zoom!', '🎧 Beat ke saath fast!', '🚀 Ab main aage!'],
      overtaken: ['😮 Arre wah!', '🦦 Tum toh pro ho!', '🔥 Zabardast jawab!'],
      victory: 'Chikoo jeet gaya! Phir se try karo!',
      defeat: 'Tum mujhse bhi fast ho! Proud of you!'
    }
  },
  {
    id: 'rival_turbo_tara',
    name: 'Turbo Jadoo',
    title: 'Jadoo, full charge pe',
    avatar: '⚡',
    image: '/arena/bots/jadoo_turbo.webp',
    difficulty: 'medium',
    vehicleName: 'Charge Dash',
    colorTheme: '#a855f7',
    topSpeed: 560,
    botBaseSpeed: 175,
    rating: 1150,
    quotes: {
      intro: 'Battery 100%! Jaldi socho, jaldi jawab do!',
      overtake: ['⚡ Full charge!', '💨 Turbo mode on!', '⌚ Beep-zoom!'],
      overtaken: ['😲 Nice move!', '🔋 Battery low ho gayi!', '🏁 Abhi khatam nahi hua!'],
      victory: 'Turbo Jadoo ne flag le liya!',
      defeat: 'Super race! Tumne jeeta!'
    }
  },
  // ── Hard ────────────────────────────────────────────────
  {
    id: 'rival_cyber_chikoo',
    name: 'Boss Minkuu',
    title: 'Arena ka chalaak champion',
    avatar: '🦊',
    image: '/arena/bots/minkuu_boss.webp',
    difficulty: 'hard',
    vehicleName: 'Shadow Fox Turbo',
    colorTheme: '#f59e0b',
    topSpeed: 620,
    botBaseSpeed: 190,
    rating: 1500,
    quotes: {
      intro: 'Champion League mein swagat hai. Dimaag full power pe chalao!',
      overtake: ['🔥 Full speed!', '🦊 Chalaak fox, tez fox!', '👑 Crown mera hai!'],
      overtaken: ['🌟 Whoa! Kya speed hai!', '⚡ Tumhari streak rukti nahi!', '🎯 Perfect jawab!'],
      victory: 'Champion abhi bhi main hoon! Achha khele!',
      defeat: 'Naya champion aa gaya! Trophy tumhari!'
    }
  },
  {
    id: 'rival_omega_core',
    name: 'Boss Chikoo',
    title: 'Arena ka final boss',
    avatar: '😎',
    image: '/arena/bots/chikoo_boss.webp',
    difficulty: 'hard',
    vehicleName: 'Cool Otter Hyperdrive',
    colorTheme: '#ef4444',
    topSpeed: 660,
    botBaseSpeed: 210,
    rating: 2000,
    quotes: {
      intro: 'Boss Chikoo ko aaj tak koi nahi hara paya. Tum pehle banoge?',
      overtake: ['😎 Too slow, dost!', '🕶️ Boss mode on!', '💨 Bye bye!'],
      overtaken: ['⚠️ Impossible!', '😳 Tumne mujhe pass kiya?!', '😤 Lucky jawab!'],
      victory: 'Boss Chikoo abhi bhi undefeated.',
      defeat: 'Tumne final boss ko hara diya! Legend!'
    }
  }
];

export const VEHICLE_BOOSTERS: VehicleBooster[] = [
  {
    id: 'boost_quantum_nitro',
    name: 'Quantum Nitro',
    tagline: '+25% Boost on Fast Answers',
    icon: '⚡',
    nitroBonus: 25,
    unlocked: true
  },
  {
    id: 'boost_neural_overdrive',
    name: 'Neural Overdrive',
    tagline: 'Streak Multiplier x2 Speed',
    icon: '🧠',
    nitroBonus: 40,
    unlocked: true
  },
  {
    id: 'boost_photon_shield',
    name: 'Photon Slipstream',
    tagline: 'Faster recovery on mistakes',
    icon: '🛡️',
    nitroBonus: 20,
    unlocked: true
  }
];

export const DEFAULT_ARENA_QUESTIONS: ArenaQuestion[] = [
  {
    id: 'aq_1',
    category: 'Predictions & Data',
    question: 'What helps an Artificial Intelligence make an accurate prediction?',
    options: [
      'High-quality training data & pattern recognition',
      'Longer physical power cables and wires',
      'Installing heavier computer cooling fans',
      'Picking random answers from a coin toss'
    ],
    correctAnswer: 'High-quality training data & pattern recognition',
    explanation: 'AI models analyze patterns across vast datasets to make intelligent, data-backed predictions!'
  },
  {
    id: 'aq_2',
    category: 'Neural Networks',
    question: 'What is the primary inspiration behind Artificial Neural Networks?',
    options: [
      'Biological neurons and synapses in the human brain',
      'Mechanical clockwork gear teeth and springs',
      'Chemical reactions inside car batteries',
      'Sorting library books alphabetically'
    ],
    correctAnswer: 'Biological neurons and synapses in the human brain',
    explanation: 'Neural networks are mathematically modeled after how interconnected neurons pass electrical signals in brains.'
  },
  {
    id: 'aq_3',
    category: 'Computer Vision',
    question: 'Which AI technology allows self-driving race vehicles to detect track obstacles?',
    options: [
      'Computer Vision & camera sensor fusion',
      'Audio volume booster equalizers',
      'Digital spreadsheet recalculations',
      'Typing speed spell-checkers'
    ],
    correctAnswer: 'Computer Vision & camera sensor fusion',
    explanation: 'Computer Vision processes video pixels in real-time to identify lanes, obstacles, and rivals!'
  },
  {
    id: 'aq_4',
    category: 'Machine Learning',
    question: 'In Machine Learning, what is "Training Data" primarily used for?',
    options: [
      'Teaching mathematical algorithms to recognize patterns',
      'Wiping out temporary browser search cookies',
      'Encrypting user passwords into hash keys',
      'Generating random static on computer monitors'
    ],
    correctAnswer: 'Teaching mathematical algorithms to recognize patterns',
    explanation: 'Training data acts as the textbook from which machine learning models learn rules and patterns.'
  },
  {
    id: 'aq_5',
    category: 'AI Ethics & Safety',
    question: 'Why is AI Ethics critical when building autonomous decision systems?',
    options: [
      'To prevent bias, ensure human safety, and guarantee fairness',
      'To make computer screens shine brighter at night',
      'To force software programs to use fewer fonts',
      'To hide how algorithms make decisions from everyone'
    ],
    correctAnswer: 'To prevent bias, ensure human safety, and guarantee fairness',
    explanation: 'Ethical AI ensures systems are safe, unbiased, inclusive, and beneficial to everyone.'
  },
  {
    id: 'aq_6',
    category: 'Reinforcement Learning',
    question: 'How does an AI racer learn the optimal racing line via Reinforcement Learning?',
    options: [
      'Through trial-and-error with rewards for speed and penalties for crashes',
      'By copying a static printed text document once',
      'By turning the vehicle power switch on and off repeatedly',
      'By calculating only the color of the track barriers'
    ],
    correctAnswer: 'Through trial-and-error with rewards for speed and penalties for crashes',
    explanation: 'Reinforcement Learning trains agents by awarding positive points for good actions and negative points for mistakes!'
  },
  {
    id: 'aq_7',
    category: 'Prompt Engineering',
    question: 'What is "Prompt Engineering" in modern Generative AI?',
    options: [
      'Crafting clear, contextual instructions to guide model outputs',
      'Soldering microchips onto physical motherboard circuits',
      'Measuring the physical temperature of GPU processors',
      'Designing plastic casings for electronic computer mice'
    ],
    correctAnswer: 'Crafting clear, contextual instructions to guide model outputs',
    explanation: 'Prompt engineering involves formulating precise, structured text prompts to unlock optimal generative answers.'
  },
  {
    id: 'aq_8',
    category: 'Robotics & Sensors',
    question: 'What device do robots use to measure distance and map surrounding environments with laser pulses?',
    options: [
      'LiDAR (Light Detection and Ranging)',
      'Digital Quartz Clockwork Timer',
      'Standard Bluetooth Speaker',
      'Mechanical Barometer Gauge'
    ],
    correctAnswer: 'LiDAR (Light Detection and Ranging)',
    explanation: 'LiDAR fires thousands of laser beams per second to create high-precision 3D spatial maps of surroundings.'
  },
  {
    id: 'aq_9',
    category: 'Natural Language Processing',
    question: 'What does "Tokenization" do in large language models?',
    options: [
      'Breaks sentences and text into smaller digestible units/tokens',
      'Converts physical currency coins into arcade tokens',
      'Deletes punctuation marks permanently from documents',
      'Locks the computer keyboard with a digital passcode'
    ],
    correctAnswer: 'Breaks sentences and text into smaller digestible units/tokens',
    explanation: 'Tokenization segments raw text into words or subwords so neural networks can process them numerically.'
  },
  {
    id: 'aq_10',
    category: 'Generative AI',
    question: 'How do Diffusion Models generate high-definition realistic images?',
    options: [
      'By progressively removing random noise until a crisp picture emerges',
      'By cutting and pasting pre-made internet photos together',
      'By scanning physical paper photographs with a desktop scanner',
      'By zooming in on pixelated icons until they look smooth'
    ],
    correctAnswer: 'By progressively removing random noise until a crisp picture emerges',
    explanation: 'Diffusion models start with pure visual static/noise and iteratively denoise it step-by-step into detailed art!'
  }
];
