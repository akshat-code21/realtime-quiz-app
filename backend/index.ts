import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import authRouter from "./controller/auth";
import quizRouter from "./controller/quiz";
import { clerkMiddleware } from "@clerk/express";

const app = express();

app.use(cors());
app.use(express.json());
app.use(clerkMiddleware());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/quizzes", quizRouter);

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(401).send("Unauthenticated!");
});

app.listen(3000, () => {
  console.log("server up at port 3000");
});
