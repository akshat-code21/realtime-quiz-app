import type { Quiz, Question } from "../generated/prisma/client";
import { client } from "../models/prisma";

export type QuizWithRelations = Quiz & {
  questions?: Question[];
  currentQuestion?: Question | null;
};

export const quizService = {
  createQuiz: async (title: string, quizDuration: number, userId: string, joinCode: string) => {
    return await client.quiz.create({
      data: {
        title,
        quizDuration,
        adminId: userId,
        joinCode
      },
    });
  },
  findAdminQuizzes: async (adminId: string) => {
    return await client.quiz.findMany({
      where: {
        adminId,
      },
      include: {
        questions: { orderBy: { order: "asc" } },
      },
    });
  },
  findUserQuizzes: async () => {
    return await client.quiz.findMany({
      include: {
        participants: {
          include: {
            User: true
          }
        },
      }
    });
  },
  findQuizDetails: async (id: string) => {
    return await client.quiz.findUnique({
      where: {
        id,
      },
      include: {
        questions: { orderBy: { order: "asc" } },
        currentQuestion: true,
        Admin: true
      },
    });
  },
  updateQuiz: async (id: string, title?: string, quizDuration?: number) => {
    return await client.quiz.update({
      where: {
        id,
      },
      data: {
        ...(title && { title }),
        ...(quizDuration !== undefined && { quizDuration }),
      },
    });
  },
  checkAdminAccessToQuiz: async (id: string, adminId: string) => {
    return await client.quiz.findUnique({
      where: {
        id,
        adminId,
      },
    });
  },
  deleteQuiz: async (id: string) => {
    return await client.quiz.delete({
      where: {
        id,
      },
    });
  },
  setQuizActive: async (id: string) => {
    const firstQuestion = await client.question.findFirst({
      where: { quizId: id },
      orderBy: { order: "asc" },
    });
    if (!firstQuestion) {
      return null; // No questions exist
    }
    return await client.quiz.update({
      where: {
        id,
      },
      data: {
        status: "ACTIVE",
        startTime: new Date(),
        currentQuestionId: firstQuestion.id,
      },
      include: {
        currentQuestion: true,
        questions: { orderBy: { order: "asc" } },
      },
    });
  },
  endQuiz: async (id: string): Promise<Quiz> => {
    return await client.quiz.update({
      where: {
        id,
      },
      data: {
        status: "COMPLETED",
        endTime: new Date(),
      },
    });
  },
  isActive: async (id: string) => {
    const quiz = await client.quiz.findUnique({
      where: {
        id,
      },
    });
    return quiz?.status === "ACTIVE";
  },
  isLastQuestion: async (id: string): Promise<boolean> => {
    const quiz: QuizWithRelations | null = await client.quiz.findUnique({
      where: { id },
      include: {
        currentQuestion: true,
        questions: { orderBy: { order: "asc" } },
      },
    });

    if (!quiz?.currentQuestion || !quiz.questions) return true;

    const lastQuestion = quiz.questions[quiz.questions.length - 1];
    return quiz.currentQuestion.id === lastQuestion?.id;
  },
  moveToNextQuestion: async (id: string) => {
    const quiz: QuizWithRelations | null = await client.quiz.findUnique({
      where: {
        id,
      },
      include: { currentQuestion: true },
    });
    if (!quiz?.currentQuestion) return null;
    const nextQuestion = await client.question.findFirst({
      where: {
        quizId: id,
        order: { gt: quiz.currentQuestion.order },
      },
      orderBy: { order: "asc" },
    });
    if (!nextQuestion) return null;
    await client.quiz.update({
      where: { id },
      data: { currentQuestionId: nextQuestion.id },
    });

    return nextQuestion;
  },
  checkQuizExists: async (id: string) => {
    const quiz = await client.quiz.findUnique({
      where: { id },
    });
    return !!quiz;
  },
  getQuizByJoinCode: async (joinCode: string) => {
    const quiz = await client.quiz.findUnique({
      where: { joinCode },
    });
    return quiz;
  }
};
