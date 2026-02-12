export interface Question {
  id: string;
  type: 'mcq' | 'poll' | 'wordcloud';
  question: string;
  options?: string[];
  correctAnswer?: number; // index
  timeLimit?: number; // seconds
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
  createdAt: string;
  hostId: string;
  code: string;
  status: 'draft' | 'active' | 'ended';
}

export interface Participant {
  id: string;
  name: string;
  score: number;
}
