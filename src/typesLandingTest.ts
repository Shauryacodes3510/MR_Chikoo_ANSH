export type AppView = 
  | 'landing' 
  | 'enrollment' 
  | 'test' 
  | 'result-pass' 
  | 'result-close' 
  | 'learning-bridge' 
  | 'verify';

export interface UserProfile {
  name: string;
  email: string;
  educationLevel?: string;
  targetRole?: string;
}

export type AICategory = 
  | 'AI Basics'
  | 'Data & Inputs'
  | 'AI Models'
  | 'Training & Learning'
  | 'Predictions & Probabilities'
  | 'Generative AI & LLMs'
  | 'AI Ethics & Hallucinations';

export interface Question {
  id: number;
  category: string;
  categoryEmoji: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  chikuRemark: string;
  hint: string;
  difficulty?: 1 | 2 | 3;
}

export interface UserTestResult {
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  timeSpentSeconds: number;
  answers: {
    questionId: number;
    selectedOptionIndex: number;
    isCorrect: boolean;
  }[];
  certificateId: string;
  dateIso: string;
  userName: string;
  userEmail: string;
}

export interface LearningTopic {
  id: string;
  title: string;
  emoji: string;
  category: AICategory;
  durationMinutes: number;
  xpReward: number;
  summary: string;
  bulletPoints: string[];
  quickQuiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}
