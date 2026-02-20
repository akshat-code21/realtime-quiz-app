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

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(clerkMiddleware());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/quizzes", quizRouter);


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server up at port ${PORT}`);
});
