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
    const orderExists = await client.question.findFirst({
      where: {
        order,
        quizId,
        adminId,
      },
    });
    return !!orderExists;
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
    title?: string,
    options?: string[],
    correctOptionIndex?: number,
    duration?: number,
    order?: number,
  ) => {
    return await client.question.update({
      where: {
        quizId,
        adminId,
        id: questionId,
      },
      data: {
        ...(title !== undefined && { title }),
        ...(options !== undefined && { options }),
        ...(correctOptionIndex !== undefined && { correctOptionIndex }),
        ...(duration !== undefined && { duration }),
        ...(order !== undefined && { order }),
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
