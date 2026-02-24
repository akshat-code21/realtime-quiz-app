export type QuestionType = 'mcq' | 'poll' | 'word-cloud';

export interface QuizOption {
    id: string;
    text: string;
    isCorrect?: boolean;
}

export interface Question {
    id: string;
    type: QuestionType;
    title: string;
    options: QuizOption[];
    timeLimit: number;
    imageUrl?: string;
}

export interface Quiz {
    id: string;
    title: string;
    description?: string;
    code?: string;
    createdAt: string;
    questions: Question[];
    participants: any[]
    participantCount?: number;
    status: 'DRAFT' | 'ACTIVE' | 'COMPLETED';
    joinCode: string
    adminId: string
}

export interface Participant {
    id: string;
    name: string;
    avatar: string;
    score: number;
    joinedAt: string;
    User: User
}

export interface QuestionResult {
    questionId: string;
    questionTitle: string;
    type: QuestionType;
    totalResponses: number;
    options: OptionResult[];
    wordCloudEntries?: WordCloudEntry[];
}

export interface OptionResult {
    id: string;
    text: string;
    count: number;
    percentage: number;
    isCorrect?: boolean;
}

export interface WordCloudEntry {
    text: string;
    weight: number;
}

export interface LiveQuizState {
    quiz: Quiz;
    currentQuestionIndex: number;
    timeRemaining: number;
    participants: Participant[];
    selectedOptionId: string | null;
    isRevealed: boolean;
    results: QuestionResult[];
}

export type Theme = 'light' | 'dark';

export interface User {
    id: string;
    name: string;
    email: string;
    avatarUrl?: string;
    createdAt: string;
}

export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

export interface Leaderboard {
    userId: string;
    correctCount: number;
    totalResponseTimeMs: number;
    name: string;
    username: string;
    totalAnswered: number;
    rank: number;
}