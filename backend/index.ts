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
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(clerkMiddleware());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/quizzes", quizRouter);


app.listen(3000, () => {
  console.log("server up at port 3000");
});
