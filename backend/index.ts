import express from "express";
import cors from "cors";
import authRouter from "./controller/auth";
import quizRouter from "./controller/quiz";
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/quizzes", quizRouter);
app.listen(3000, () => {
  console.log("server up at port 3000");
});
