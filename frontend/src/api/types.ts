export interface CreateQuizData {
    title: string
    quizDuration: number,
    joinCode: string
}
export interface UpdateQuizData {
    title?: string
    quizDuration?: number
}

export interface QuestionData {
    title: string;
    options: string[];
    correctOptionIndex: number
    order: number;
    duration: number
}


export interface UpdateQuestionData {
    title?: string;
    options?: string[];
    correctOptionIndex?: number
    order?: number;
    duration?: number
}

export interface SubmitAnswerData {
    selectedOption: string;
    selectedOptionIndex: number
    responseTimeMs: number
}