import { client } from "../models/prisma";

export const leaderboardService = {
    getLeaderboard: async (quizId: string, limit: number, offset: number) => {
        const correctGrouped = await client.answer.groupBy({
            by: ["userId"],
            where: {
                Question: { quizId },
                isCorrect: true,
            },
            _count: { id: true },
            _sum: { responseTimeMs: true },
            orderBy: [
                { _count: { id: "desc" } },
                { _sum: { responseTimeMs: "asc" } },
            ],
            take: limit,
            skip: offset,
        });

        if (correctGrouped.length === 0) return [];

        const userIds = correctGrouped.map((l) => l.userId);

        const [users, totalAnsweredGrouped] = await Promise.all([
            client.user.findMany({
                where: { id: { in: userIds } },
                select: { id: true, name: true, username: true },
            }),
            client.answer.groupBy({
                by: ["userId"],
                where: {
                    Question: { quizId },
                    userId: { in: userIds },
                },
                _count: { id: true },
            }),
        ]);

        const userMap = new Map(users.map((u) => [u.id, u]));
        const totalAnsweredMap = new Map(
            totalAnsweredGrouped.map((g) => [g.userId, g._count.id])
        );

        return correctGrouped.map((l, idx) => ({
            rank: offset + idx + 1,
            userId: l.userId,
            name: userMap.get(l.userId)?.name ?? "Unknown",
            username: userMap.get(l.userId)?.username ?? "",
            correctCount: l._count.id,
            totalResponseTimeMs: l._sum.responseTimeMs ?? 0,
            totalAnswered: totalAnsweredMap.get(l.userId) ?? 0,
        }));
    },
};