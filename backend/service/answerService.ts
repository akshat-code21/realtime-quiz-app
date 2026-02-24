import type { Answer } from "../generated/prisma/client";
import { client } from "../models/prisma";

type AnswerWithRelations = Answer & {
  User: { id: string; username: string; name: string };
  Question: { id: string; title: string };
};

export const answerService = {
  createAnswer: async (
    questionId: string,
    userId: string,
    selectedOption: string,
    selectedOptionIndex: number,
    responseTimeMs: number,
  ) => {
    const question = await client.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      throw new Error("Question not found");
    }

    const isCorrect = question.correctOptionIndex === selectedOptionIndex;
    return await client.answer.create({
      data: {
        questionId,
        userId,
        selectedOption,
        selectedIndex: selectedOptionIndex,
        isCorrect,
        responseTimeMs,
        submittedAt: new Date(),
      },
    });
  },
  checkIfAnswerExists: async (questionId: string, userId: string) => {
    const answer = await client.answer.findFirst({
      where: {
        questionId,
        userId,
      },
    });
    return !!answer;
  },
  getAllAnswersForUserInQuiz: async (
    quizId: string,
    userId: string,
    questionId?: string,
  ) => {
    return await client.answer.findMany({
      where: {
        userId,
        Question: {
          quizId,
        },
        ...(questionId && { questionId }),
      },
      include: {
        Question: true,
      },
      orderBy: {
        submittedAt: "asc",
      },
    });
  },
  getAllAnswersForQuiz: async (
    quizId: string,
    userId?: string,
    questionId?: string,
    limit: number = 50,
    offset: number = 0,
  ): Promise<{ answers: any[]; total: number }> => {
    const where: any = {
      question: {
        quizId,
      },
    };

    if (userId) {
      where.userId = userId;
    }

    if (questionId) {
      where.questionId = questionId;
    }

    const [answers, total] = await Promise.all([
      client.answer.findMany({
        where,
        include: {
          User: {
            select: {
              id: true,
              username: true,
              name: true,
            },
          },
          Question: {
            select: {
              id: true,
              title: true,
            },
          },
        },
        orderBy: {
          submittedAt: "desc",
        },
        take: limit,
        skip: offset,
      }),
      client.answer.count({ where }),
    ]);

    // Map to response format
    const formattedAnswers = answers.map((answer: AnswerWithRelations) => ({
      id: answer.id,
      userId: answer.userId,
      username: answer.User.username,
      questionId: answer.questionId,
      questionTitle: answer.Question.title,
      selectedOption: answer.selectedOption,
      selectedIndex: answer.selectedIndex,
      isCorrect: answer.isCorrect,
      responseTimeMs: answer.responseTimeMs,
      submittedAt: answer.submittedAt,
    }));

    return { answers: formattedAnswers, total };
  },
  getUserScoreForQuiz: async (
    quizId: string,
    userId: string,
  ) => {
    // const answers = await client.answer.findMany({
    //   where: {
    //     userId,
    //     Question: {
    //       quizId,
    //     },
    //   },
    // });

    // const totalCorrect = answers.filter((a: Answer) => a.isCorrect).length;
    // const totalAnswered = answers.length;
    // const percentage =
    //   totalAnswered > 0 ? (totalCorrect / totalAnswered) * 100 : 0;

    // return {
    //   totalCorrect,
    //   totalAnswered,
    //   percentage: Math.round(percentage * 100) / 100, // Round to 2 decimal places
    // };
    const score = await client.userQuizScore.findUnique({
      where: {
        userId_quizId: {
          userId,
          quizId,
        },
      },
    });
    return score
  },
  getAnswer: async (answerId: string) => {
    return await client.answer.findUnique({
      where: { id: answerId },
    });
  },
  checkAnswerBelongsToQuiz: async (
    answerId: string,
    quizId: string,
  ): Promise<boolean> => {
    const answer = await client.answer.findFirst({
      where: {
        id: answerId,
        Question: {
          quizId,
        },
      },
    });
    return !!answer;
  },
};
