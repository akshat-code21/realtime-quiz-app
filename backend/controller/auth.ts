import { Router } from "express";
import { authService } from "../service/authService";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "../config/config";
const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
  const { username, name, password, role, email } = req.body;
  // TODO: input validation
  const user = await authService.checkIfUserExists(email, password);
  if (user) {
    res.status(409).json({
      message: "user already exists",
    });
    return;
  }
  await authService.signup(name, username, email, password, role);
  res.status(201).json({
    message: "user created",
  });
});

authRouter.post("/signin", async (req, res) => {
  const { email, password } = req.body;
  // TODO: input validation
  const user = await authService.checkIfUserExists(email, password);
  if (!user) {
    res.status(401).json({
      message: "user doesn't exist",
    });
    return;
  }
  const token = jwt.sign(
    {
      userId: user.id,
      role: user.role,
    } as JwtPayload,
    JWT_SECRET as string,
  );
  res.json({
    token,
  });
});

export default authRouter;
