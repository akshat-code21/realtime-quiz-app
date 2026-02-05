import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { JWT_SECRET } from "../config/config";
import e from "express";
export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeaders = req.headers["authorization"];
  if (!authHeaders) {
    res.status(400).json({
      message: "auth headers not sent",
    });
    return;
  }
  const token = authHeaders.split(" ")[1];
  const decoded = jwt.verify(token as string, JWT_SECRET as string);
  if (decoded) {
    req.userId = (decoded as JwtPayload).userId;
    next();
  }
  res.status(401).json({
    message: "jwt not verified",
  });
  return;
};

export const adminMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeaders = req.headers["authorization"];
  if (!authHeaders) {
    res.status(403).json({
      message: "auth headers not sent",
    });
    return;
  }
  const token = authHeaders.split(" ")[1];
  const decoded = jwt.verify(token as string, JWT_SECRET as string);
  if (decoded) {
    if ((decoded as JwtPayload).role === "ADMIN") next();
  }
  res.status(403).json({
    message: "not an admin",
  });
  return;
};
