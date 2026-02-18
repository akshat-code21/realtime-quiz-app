import { Router } from "express";
import { authMiddleware } from "../middleware";

const authRouter = Router();

authRouter.get("/me", authMiddleware, async (req, res) => {
  res.json({
    userId: req.userId,
    user: req.user,
  });
});

authRouter.post("/logout", authMiddleware, (req, res) => {
  res.json({ message: "Logged out successfully" });
});

export default authRouter;
