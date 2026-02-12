import { Quiz } from "@/types";

export const MOCK_QUIZZES: Quiz[] = [
  {
    id: "1",
    title: "Web Development Trivia",
    description: "Test your knowledge of modern web technologies.",
    hostId: "host1",
    code: "WEB123",
    status: "draft",
    createdAt: "2023-10-27T10:00:00Z",
    questions: [
      {
        id: "q1",
        type: "mcq",
        question: "What does CSS stand for?",
        options: ["Computer Style Sheets", "Creative Style Sheets", "Cascading Style Sheets", "Colorful Style Sheets"],
        correctAnswer: 2,
        timeLimit: 30
      },
      {
        id: "q2",
        type: "poll",
        question: "What is your favorite framework?",
        options: ["React", "Vue", "Angular", "Svelte"],
        timeLimit: 45
      }
    ]
  },
  {
    id: "2",
    title: "JavaScript Basics",
    description: "Fundamental concepts of JS.",
    hostId: "host1",
    code: "JS2026",
    status: "active",
    createdAt: "2023-10-26T14:30:00Z",
    questions: [
      {
        id: "q1",
        type: "mcq",
        question: "Which keyword is used to declare a constant?",
        options: ["var", "let", "const", "fix"],
        correctAnswer: 2,
        timeLimit: 20
      }
    ]
  }
];
