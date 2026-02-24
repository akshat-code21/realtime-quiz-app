import { client } from "../models/prisma"

export const resultService = {
    getQuizResults: async (quizId: string) => {
        // 1. Fetch quiz info + participant count
        const quiz = await client.quiz.findUnique({
            where: { id: quizId },
            include: {
                _count: { select: { participants: true } },
            },
        })

        if (!quiz) return null

        // 2. Fetch all questions for this quiz (ordered)
        const questions = await client.question.findMany({
            where: { quizId },
            orderBy: { order: 'asc' },
        })

        // 3. Fetch grouped answer counts per (questionId, selectedIndex)
        const grouped = await client.answer.groupBy({
            by: ['questionId', 'selectedIndex'],
            _count: { id: true },
            where: {
                Question: { quizId },
            },
        })

        const shapedQuestions = questions.map((q) => {
            const questionRows = grouped.filter((g) => g.questionId === q.id)

            const totalResponses = questionRows.reduce((sum, g) => sum + g._count.id, 0)

            const options = q.options.map((text, idx) => {
                const row = questionRows.find((g) => g.selectedIndex === idx)
                return {
                    id: String(idx),
                    text,
                    count: row?._count.id ?? 0,
                    isCorrect: idx === q.correctOptionIndex,
                }
            })

            return {
                questionId: q.id,
                questionTitle: q.title,
                type: 'mcq' as const,
                totalResponses,
                options,
            }
        })

        return {
            title: quiz.title,
            participantCount: quiz._count.participants,
            questions: shapedQuestions,
        }
    }
}