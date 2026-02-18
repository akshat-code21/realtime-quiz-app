import { client } from "../models/prisma";
import type { Role } from "../types/types";
import { randomUUID } from "crypto";

// AuthService is deprecated.
export const authService = {
  signup: async (
    name: string,
    userName: string,
    email: string,
    password: string,
    role: Role,
  ) => {
    return await client.user.create({
      data: {
        id: randomUUID(),
        name,
        username: userName,
        password,
        role,
        email,
      },
    });
  },
  checkIfUserExists: async (email: string, password: string) => {
    return await client.user.findUnique({
      where: {
        email: email,
        password: password,
      },
    });
  },
};
