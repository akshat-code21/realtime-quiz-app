import { client } from "../models/prisma";

export const participantService = {
  createParticipant: async (quizId: string, userId: string) => {
    return await client.quizParticipant.create({
      data: {
        quizId,
        userId,
      },
    });
  },
  checkIfParticipantExists: async (quizId: string, userId: string) => {
    const participant = await client.quizParticipant.findFirst({
      where: {
        quizId,
        userId,
      },
    });
    return !!participant;
  },
  getAllParticipants: async (quizId: string, limit: number, offset: number) => {
    return await client.quizParticipant.findMany({
      where: {
        quizId,
      },
      include: {
        User: true,
      },
      take: limit,
      skip: offset,
    });
  },
};
