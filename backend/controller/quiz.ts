import { Router } from "express";
import { quizService } from "../service/quizService";

const quizRouter = Router();

quizRouter.post("/quizzes", async (req, res) => {
  const { title } = req.body;
  const quiz = await quizService.createQuiz(title);
});
