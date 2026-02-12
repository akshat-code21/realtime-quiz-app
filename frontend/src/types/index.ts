export type QuestionType = 'mcq' | 'poll' | 'wordcloud'
export type UserRole = 'host' | 'participant'

export interface Question {
  id: string
  type: QuestionType
  text: string
  options?: string[]
  timeLimit: number
  image?: string
}

export interface Quiz {
  id: string
  code: string
  title: string
  description: string
  host: string
  questions: Question[]
  isLive: boolean
  currentQuestionIndex: number
  createdAt: Date
}

export interface Participant {
  id: string
  name: string
  quizCode: string
  joinedAt: Date
}

export interface QuizResult {
  questionId: string
  answer: string | string[]
  answeredAt: Date
}

export interface Answer {
  optionId: string
  count: number
  percentage: number
}

export interface MCQResult {
  questionId: string
  type: 'mcq'
  question: string
  options: string[]
  answers: Answer[]
  correctOption?: string
}

export interface PollResult {
  questionId: string
  type: 'poll'
  question: string
  options: string[]
  answers: Answer[]
}

export interface WordCloudResult {
  questionId: string
  type: 'wordcloud'
  question: string
  words: Array<{
    text: string
    count: number
    size: 'small' | 'medium' | 'large'
  }>
}

export type Result = MCQResult | PollResult | WordCloudResult
