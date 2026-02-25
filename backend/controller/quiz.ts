import { Router, type Request } from "express";
import { quizService, type QuizWithRelations } from "../service/quizService";
import { adminMiddleware, authMiddleware } from "../middleware";
import type { Answer, Quiz } from "../generated/prisma/client";
import { questionService } from "../service/questionService";
import { client } from "../models/prisma";
import { answerService } from "../service/answerService";
import { participantService } from "../service/participantService";
import { resultService } from "../service/resultService";
import { leaderboardService } from "../service/leaderboardService";
import { answerQuestionSchema, createQuestionSchema, createQuizSchema, joinQuizSchema, showLeaderboardSchema, updateQuestionSchema, updateQuizSchema } from "../validators";

type AnswerWithRelations = Answer & {
  Question: { title: string };
};

const quizRouter = Router();

quizRouter.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  const { success, data, error } = createQuizSchema.safeParse(req.body);
  if (!success) {
    res.status(400).json({ message: error.message });
    return;
  }
  const { title, quizDuration, joinCode } = data;
  const quiz = await quizService.createQuiz(title, quizDuration, req.userId!, joinCode);
  res.status(201).json({
    message: "quiz created",
    quizId: quiz.id
  });
});

quizRouter.get("/admin", authMiddleware, adminMiddleware, async (req, res) => {
  const adminQuizzes = await quizService.findAdminQuizzes(req.userId!);
  res.status(200).json({
    adminQuizzes,
  });
});

quizRouter.get("/", authMiddleware, async (req, res) => {
  const quizzes = await quizService.findUserQuizzes();
  res.status(200).json({
    quizzes,
  });
});

quizRouter.post("/join", authMiddleware, async (req, res) => {
  const { success, data, error } = joinQuizSchema.safeParse(req.body);
  if (!success) {
    res.status(400).json({ message: error.message });
    return;
  }
  const { joinCode } = data;
  const quiz = await quizService.getQuizByJoinCode(joinCode);
  if (!quiz) {
    res.status(404).json({
      message: "Quiz does not exist",
    });
    return;
  }
  if (quiz.status === "COMPLETED") {
    res.status(400).json({ message: "Quiz is completed" });
    return;
  }
  const participantExists = await participantService.checkIfParticipantExists(
    quiz.id,
    req.userId!,
  );
  if (participantExists) {
    res.status(409).json({
      message: "participant already exists",
    });
    return;
  }
  const participant = await participantService.createParticipant(
    quiz.id,
    req.userId!,
  );
  res.status(200).json({
    participant,
    quizId: quiz.id
  });
});


quizRouter.get("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const quiz = await quizService.findQuizDetails(id as string);
  if (!quiz) {
    res.status(404).json({
      message: "quiz doesn't exist",
    });
    return;
  }
  res.status(200).json({
    quiz,
  });
});

quizRouter.patch("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  const { id } = req.params;
  const { success, data, error } = updateQuizSchema.safeParse(req.body);
  if (!success) {
    res.status(400).json({ message: error.message });
    return;
  }
  const { title, quizDuration } = data;
  const access = await quizService.checkAdminAccessToQuiz(
    id as string,
    req.userId!,
  );
  if (!access) {
    res.status(403).json({
      message: "Not quiz admin",
    });
    return;
  }
  const quiz = await quizService.updateQuiz(id as string, title, quizDuration);
  if (!quiz) {
    res.status(404).json({
      message: "quiz doens't exist",
    });
    return;
  }
  res.status(200).json({
    message: "quiz updated",
    quiz,
  });
});

quizRouter.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  const { id } = req.params;
  const access = await quizService.checkAdminAccessToQuiz(
    id as string,
    req.userId!,
  );
  if (!access) {
    res.status(403).json({
      message: "Not quiz admin",
    });
    return;
  }
  const quiz = await quizService.deleteQuiz(id as string);
  if (!quiz) {
    res.status(404).json({
      message: "quiz doesn't exist",
    });
    return;
  }
  res.status(200).json({
    message: "quiz deleted",
  });
});

quizRouter.post(
  "/:id/start",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { id } = req.params;
    const access = await quizService.checkAdminAccessToQuiz(
      id as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    const quiz: QuizWithRelations | null = await quizService.setQuizActive(
      id as string,
    );
    if (!quiz) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    if (quiz.questions?.length === 0 || !quiz.currentQuestion) {
      res.status(400).json({
        message: "quiz has no questions",
      });
      return;
    }
    res.status(200).json({
      quiz,
    });
  },
);

quizRouter.post(
  "/:id/end",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { id } = req.params;
    const quizExists = await quizService.checkQuizExists(id as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const access = await quizService.checkAdminAccessToQuiz(
      id as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    const isActive = await quizService.isActive(id as string);
    if (!isActive) {
      res.status(400).json({
        message: "quiz not active",
      });
      return;
    }
    const quiz = quizService.endQuiz(id as string);
    if (!quiz) {
      res.status(404).json({
        message: "quiz not found",
      });
      return;
    }
    res.status(200).json({
      message: "quiz ended",
    });
  },
);

quizRouter.post(
  "/:id/next-question",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { id } = req.params;
    const quizExists = await quizService.checkQuizExists(id as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const access = await quizService.checkAdminAccessToQuiz(
      id as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    const isActive = await quizService.isActive(id as string);
    if (!isActive) {
      res.status(400).json({
        message: "quiz not active",
      });
      return;
    }
    const isLastQuestion = await quizService.isLastQuestion(id as string);
    if (isLastQuestion) {
      return res.status(400).json({
        message: "No more questions available",
      });
    }
    const nextQuestion = await quizService.moveToNextQuestion(id as string);
    if (!nextQuestion) {
      return res.status(400).json({
        message: "Failed to move to next question",
      });
    }
    const updatedQuiz = await quizService.findQuizDetails(id as string);

    return res.status(200).json({
      message: "Moved to next question",
      updatedQuiz,
    });
  },
);

quizRouter.post(
  "/:id/show-leaderboard",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    // TODO: input validation
    const { id } = req.params;
    const { success, data, error } = showLeaderboardSchema.safeParse(req.body);
    if (!success) {
      res.status(400).json({ message: error.message });
      return;
    }
    const { show } = data;
    const quizExists = await quizService.checkQuizExists(id as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const access = await quizService.checkAdminAccessToQuiz(
      id as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    // TODO: leaderboard service integration
  },
);

quizRouter.get(
  "/:id/leaderboard",
  authMiddleware,
  async (req: Request, res) => {
    const { id } = req.params;
    const { limit, offset } = req.query;
    let intLimit = parseInt(limit as string);
    let intOffset = parseInt(offset as string);
    if (intLimit < 1 || !intLimit || Number.isNaN(intLimit)) {
      intLimit = 10;
    }
    if (intOffset < 1 || !intOffset || Number.isNaN(intOffset)) {
      intOffset = 0;
    }
    const quizExists = await quizService.checkQuizExists(id as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const leaderboard = await leaderboardService.getLeaderboard(id as string, intLimit, intOffset);
    res.status(200).json({
      leaderboard,
    });
  },
);

quizRouter.post(
  "/:id/questions",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { id } = req.params;
    const { success, data, error } = createQuestionSchema.safeParse(req.body);
    if (!success) {
      res.status(400).json({ message: error.message });
      return;
    }
    const { title, options, correctOptionIndex, order, duration } = data;
    const quizExists = await quizService.checkQuizExists(id as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const access = await quizService.checkAdminAccessToQuiz(
      id as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    const duplicateOrderCheck = await questionService.checkForDuplicateOrder(
      order,
      id as string,
      req.userId!,
    );
    if (duplicateOrderCheck) {
      res.status(400).json({
        message: "duplicate order",
      });
      return;
    }
    const question = await questionService.createQuestion(
      title,
      options,
      correctOptionIndex,
      order,
      duration,
      req.userId!,
      id as string,
    );
    res.status(201).json({
      question,
    });
  },
);

quizRouter.get(
  "/:id/questions",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { id } = req.params;
    const quizExists = await quizService.checkQuizExists(id as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const access = await quizService.checkAdminAccessToQuiz(
      id as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    const questions = await questionService.getAllQuestionsForQuiz(
      id as string,
    );
    res.status(200).json({
      questions,
    });
  },
);

quizRouter.patch(
  "/:quizId/questions/:questionId",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { quizId, questionId } = req.params;
    const { success, data, error } = updateQuestionSchema.safeParse(req.body);
    if (!success) {
      res.status(400).json({ message: error.message });
      return;
    }
    const { title, options, correctOptionIndex, duration, order } = data;
    const quizExists = await quizService.checkQuizExists(quizId as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const access = await quizService.checkAdminAccessToQuiz(
      quizId as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    const question = await questionService.updateQuestion(
      quizId as string,
      questionId as string,
      req.userId!,
      title,
      options,
      correctOptionIndex,
      duration,
      order
    );
    res.status(200).json({
      question,
    });
  },
);

quizRouter.delete(
  "/:quizId/questions/:questionId",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { quizId, questionId } = req.params;
    const quizExists = await quizService.checkQuizExists(quizId as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const access = await quizService.checkAdminAccessToQuiz(
      quizId as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    const question = await questionService.deleteQuestion(
      quizId as string,
      questionId as string,
      req.userId!,
    );
    res.status(204).json({
      message: "deleted successfully",
    });
  },
);

quizRouter.post(
  "/:quizId/questions/:questionId/answer",
  authMiddleware,
  async (req, res) => {
    const { quizId, questionId } = req.params;
    const { success,data, error } =  answerQuestionSchema.safeParse(req.body);
    if (!success) {
      res.status(400).json({ message: error.message });
      return;
    }
    const { selectedOption, selectedOptionIndex, responseTimeMs } = data;
    const quizExists = await quizService.checkQuizExists(quizId as string);
    if (!quizExists) {
      res.status(404).json({
        message: "Quiz does not exist",
      });
      return;
    }

    const question = await client.question.findUnique({
      where: { id: questionId as string },
    });
    if (!question || question.quizId !== quizId) {
      res.status(404).json({
        message: "Question does not exist",
      });
      return;
    }

    const answerExists = await answerService.checkIfAnswerExists(
      questionId as string,
      req.userId!,
    );
    if (answerExists) {
      res.status(409).json({
        message: "You have already answered this question",
      });
      return;
    }

    try {
      const answer = await answerService.createAnswer(
        questionId as string,
        req.userId!,
        selectedOption,
        selectedOptionIndex,
        responseTimeMs,
      );

      res.status(201).json({
        message: "Answer submitted successfully",
        data: {
          id: answer.id,
          userId: answer.userId,
          questionId: answer.questionId,
          selectedOption: answer.selectedOption,
          selectedIndex: answer.selectedIndex,
          isCorrect: answer.isCorrect,
          responseTimeMs: answer.responseTimeMs,
          submittedAt: answer.submittedAt,
          createdAt: answer.createdAt,
        },
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to submit answer",
      });
      return;
    }
  },
);

quizRouter.get("/:quizId/my-answers", authMiddleware, async (req, res) => {
  const { questionId } = req.query;
  const { quizId } = req.params;

  const quizExists = await quizService.checkQuizExists(quizId as string);
  if (!quizExists) {
    res.status(404).json({
      message: "Quiz does not exist",
    });
    return;
  }

  try {
    const answers = await answerService.getAllAnswersForUserInQuiz(
      quizId as string,
      req.userId!,
      questionId ? (questionId as string) : undefined,
    );

    const score = await answerService.getUserScoreForQuiz(
      quizId as string,
      req.userId!,
    );

    const formattedAnswers = answers.map((answer: AnswerWithRelations) => ({
      id: answer.id,

      questionId: answer.questionId,
      questionTitle: answer.Question?.title,
      selectedOption: answer.selectedOption,
      selectedIndex: answer.selectedIndex,
      isCorrect: answer.isCorrect,
      responseTimeMs: answer.responseTimeMs,
      submittedAt: answer.submittedAt,
    }));

    res.status(200).json({
      message: "Answers retrieved successfully",
      data: {
        quizId: quizId as string,
        userId: req.userId!,
        answers: formattedAnswers,
        // totalCorrect: score.totalCorrect,
        // totalAnswered: score.totalAnswered,
        // percentage: score.percentage,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve answers",
    });
    return;
  }
});

quizRouter.get(
  "/:quizId/answers",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { userId, questionId, limit, offset } = req.query;
    const { quizId } = req.params;

    const quizExists = await quizService.checkQuizExists(quizId as string);
    if (!quizExists) {
      res.status(404).json({
        message: "Quiz does not exist",
      });
      return;
    }

    const access = await quizService.checkAdminAccessToQuiz(
      quizId as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }

    let limitNum = Number(limit) || 50;
    let offsetNum = Number(offset) || 0;

    if (limitNum < 1 || limitNum > 100) {
      limitNum = 50;
    }
    if (offsetNum < 0) {
      offsetNum = 0;
    }

    try {
      const { answers, total } = await answerService.getAllAnswersForQuiz(
        quizId as string,
        userId ? (userId as string) : undefined,
        questionId ? (questionId as string) : undefined,
        limitNum,
        offsetNum,
      );

      res.status(200).json({
        message: "Answers retrieved successfully",
        data: {
          quizId: quizId as string,
          answers,
          pagination: {
            total,
            limit: limitNum,
            offset: offsetNum,
          },
        },
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to retrieve answers",
      });
      return;
    }
  },
);

quizRouter.get(
  "/:quizId/participants",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { quizId } = req.params;
    const { limit, offset } = req.query;
    let limitNum = Number(limit);
    let offsetNum = Number(offset);
    if (!limitNum || limitNum < 0) {
      limitNum = 10;
    }
    if (!offsetNum || offsetNum < 0) {
      offsetNum = 0;
    }
    const quizExists = await quizService.checkQuizExists(quizId as string);
    if (!quizExists) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    const access = await quizService.checkAdminAccessToQuiz(
      quizId as string,
      req.userId!,
    );
    if (!access) {
      res.status(403).json({
        message: "Not quiz admin",
      });
      return;
    }
    const participants = await participantService.getAllParticipants(
      quizId as string,
      limitNum,
      offsetNum,
    );
    res.status(200).json({
      participants,
    });
  },
);

quizRouter.get('/:quizId/results', authMiddleware, async (req, res) => {
  const { quizId } = req.params;
  const quizExists = await quizService.checkQuizExists(quizId as string);
  if (!quizExists) {
    res.status(404).json({
      message: "quiz doesn't exist",
    });
    return;
  }
  const results = await resultService.getQuizResults(quizId as string);
  res.status(200).json({
    results,
  });
})

quizRouter.get('/:quizId/my-score', authMiddleware, async (req, res) => {
  const { quizId } = req.params;
  const quizExists = await quizService.checkQuizExists(quizId as string);
  if (!quizExists) {
    res.status(404).json({
      message: "quiz doesn't exist",
    });
    return;
  }
  const score = await answerService.getUserScoreForQuiz(
    quizId as string,
    req.userId!,
  );
  res.status(200).json({
    score,
  });
})

export default quizRouter;
