import { Quiz, Question, Result } from '@/types'

export const mockQuestions: Question[] = [
  {
    id: '1',
    type: 'mcq',
    text: 'What is the capital of France?',
    options: ['London', 'Paris', 'Berlin', 'Madrid'],
    timeLimit: 30,
  },
  {
    id: '2',
    type: 'poll',
    text: 'What is your preferred programming language?',
    options: ['JavaScript', 'Python', 'Go', 'Rust'],
    timeLimit: 25,
  },
  {
    id: '3',
    type: 'wordcloud',
    text: 'What word comes to mind when you think of AI?',
    timeLimit: 20,
  },
  {
    id: '4',
    type: 'mcq',
    text: 'Which planet is closest to the Sun?',
    options: ['Venus', 'Mercury', 'Earth', 'Mars'],
    timeLimit: 30,
  },
  {
    id: '5',
    type: 'poll',
    text: 'How often do you attend tech meetups?',
    options: ['Weekly', 'Monthly', 'Rarely', 'Never'],
    timeLimit: 25,
  },
]

export const mockQuizzes: Quiz[] = [
  {
    id: '1',
    code: 'ABC123',
    title: 'World Capitals Quiz',
    description: 'Test your knowledge about world capitals',
    host: 'John Doe',
    questions: mockQuestions.slice(0, 3),
    isLive: true,
    currentQuestionIndex: 0,
    createdAt: new Date(),
  },
  {
    id: '2',
    code: 'XYZ789',
    title: 'Programming Languages Poll',
    description: 'Quick poll about programming preferences',
    host: 'Jane Smith',
    questions: mockQuestions.slice(1, 4),
    isLive: false,
    currentQuestionIndex: 0,
    createdAt: new Date(),
  },
  {
    id: '3',
    code: 'DEF456',
    title: 'Tech Industry Insights',
    description: 'Gather opinions from the tech community',
    host: 'Mike Johnson',
    questions: mockQuestions,
    isLive: true,
    currentQuestionIndex: 2,
    createdAt: new Date(),
  },
]

export const mockResults: Result[] = [
  {
    questionId: '1',
    type: 'mcq',
    question: 'What is the capital of France?',
    options: ['London', 'Paris', 'Berlin', 'Madrid'],
    answers: [
      { optionId: 'London', count: 5, percentage: 10 },
      { optionId: 'Paris', count: 45, percentage: 90 },
      { optionId: 'Berlin', count: 0, percentage: 0 },
      { optionId: 'Madrid', count: 0, percentage: 0 },
    ],
    correctOption: 'Paris',
  },
  {
    questionId: '2',
    type: 'poll',
    question: 'What is your preferred programming language?',
    options: ['JavaScript', 'Python', 'Go', 'Rust'],
    answers: [
      { optionId: 'JavaScript', count: 25, percentage: 35 },
      { optionId: 'Python', count: 30, percentage: 42 },
      { optionId: 'Go', count: 10, percentage: 14 },
      { optionId: 'Rust', count: 6, percentage: 9 },
    ],
  },
  {
    questionId: '3',
    type: 'wordcloud',
    question: 'What word comes to mind when you think of AI?',
    words: [
      { text: 'Future', count: 25, size: 'large' },
      { text: 'Technology', count: 20, size: 'large' },
      { text: 'Innovation', count: 18, size: 'large' },
      { text: 'Learning', count: 15, size: 'medium' },
      { text: 'Data', count: 12, size: 'medium' },
      { text: 'Automation', count: 10, size: 'medium' },
      { text: 'Robots', count: 8, size: 'small' },
      { text: 'Neural', count: 7, size: 'small' },
    ],
  },
]
