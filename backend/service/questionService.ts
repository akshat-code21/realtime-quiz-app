import { client } from "../models/prisma";

export const questionService = {
  createQuestion: async (
    title: string,
    options: string[],
    correctOptionIndex: number,
    order: number,
    duration: number,
    adminId: string,
    quizId: string,
  ) => {
    return await client.question.create({
      data: {
        title,
        options,
        correctOptionIndex,
        order,
        duration,
        adminId,
        quizId,
        correctOption: options[correctOptionIndex] as string,
      },
    });
  },
  checkForDuplicateOrder: async (
    order: number,
    quizId: string,
    adminId: string,
  ) => {
    const orderExists = await client.question.findUnique({
      where: {
        order,
        quizId,
        adminId,
      },
    });
    return orderExists!!;
  },
  getAllQuestionsForQuiz: async (quizId: string) => {
    return await client.question.findMany({
      where: {
        quizId,
      },
      orderBy: {
        order: "asc",
      },
    });
  },
  updateQuestion: async (
    quizId: string,
    questionId: string,
    adminId: string,
    title: string,
    options: string[],
    correctOptionIndex: number,
    duration: number,
  ) => {
    return await client.question.update({
      where: {
        quizId,
        adminId,
        id: questionId,
      },
      data: {
        ...(title && { title }),
        ...(options && { options }),
        ...(correctOptionIndex && { correctOptionIndex }),
        ...(duration && { duration }),
      },
    });
  },
  deleteQuestion: async (
    quizId: string,
    questionId: string,
    adminId: string,
  ) => {
    return await client.question.delete({
      where: {
        quizId,
        id: questionId,
        adminId,
      },
    });
  },
};
