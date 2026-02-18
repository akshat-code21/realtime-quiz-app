import type { User as PrismaUser } from "../generated/prisma/client";
import "express";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
      user?: PrismaUser;
      auth?: {
        userId: string;
        sessionId?: string;
        orgId?: string;
      };
    }
  }
}
