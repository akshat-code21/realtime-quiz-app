import type { NextFunction, Request, Response } from "express";
import { getAuth } from "@clerk/express";
import { clerkClient } from "@clerk/express";
import { client } from "../models/prisma";

export const findOrCreateUser = async (clerkId: string) => {
  let user = await client.user.findFirst({
    where: { id: clerkId },
  });

  if (!user) {
    let name = "User";
    let username = clerkId;
    let email = "";

    try {
      const clerkUser = await clerkClient.users.getUser(clerkId);
      name = clerkUser.firstName || clerkUser.lastName || "User";
      username = clerkUser.username || clerkId;
      email =
        clerkUser.emailAddresses?.[0]?.emailAddress || "";
    } catch (err) {
      console.error("Failed to fetch Clerk user details:", err);
    }

    user = await client.user.create({
      data: {
        id: clerkId,
        name,
        username,
        email,
        password: "",
        role: "USER",
      },
    });
  }

  return user;
};

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const auth = getAuth(req);

  if (!auth?.userId) {
    return res.status(401).json({ message: "Unauthenticated" });
  }

  const user = await findOrCreateUser(auth.userId);

  req.userId = auth.userId;
  req.user = user;
  next();
};

export const adminMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthenticated" });
  }

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Not an admin" });
  }

  next();
};
