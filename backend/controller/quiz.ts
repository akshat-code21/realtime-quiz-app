import { Router, type Request } from "express";
import { quizService } from "../service/quizService";
import { adminMiddleware, authMiddleware } from "../middleware";
import type { Quiz } from "../generated/prisma/client";
import { questionService } from "../service/questionService";

const quizRouter = Router();

quizRouter.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  const { title, quizDuration } = req.body;
  // TODO: input validation
  const quiz = await quizService.createQuiz(title, quizDuration, req.userId!);
  res.status(201).json({
    message: "quiz created",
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
  const { title, quizDuration } = req.body;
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
    const quiz: Quiz = await quizService.setQuizActive(id as string);
    if (!quiz) {
      res.status(404).json({
        message: "quiz doesn't exist",
      });
      return;
    }
    if (quiz.questions.length === 0 || !quiz.currentQuestion) {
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
    const { show } = req.body;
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
    // TODO: leaderboard service integration
  },
);

quizRouter.post(
  "/:id/questions",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { id } = req.params;
    const { title, options, correctOptionIndex, order, duration } = req.body;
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
    const { title, options, correctOptionIndex, duration } = req.body;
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
