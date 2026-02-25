import z from "zod"

export const createQuizSchema = z.object({
    title : z.string().min(1, { message: "Title is required" }),
    quizDuration : z.number().min(1, { message: "Quiz duration is required" }),
    joinCode : z.string().min(1, { message: "Join code is required" }),
})

export const joinQuizSchema = z.object({
    joinCode : z.string().min(1, { message: "Join code is required" }),
})

export const updateQuizSchema = z.object({
    title : z.string().min(1, { message: "Title is required" }).optional(),
    quizDuration : z.number().min(1, { message: "Quiz duration is required" }).optional(),
})

export const showLeaderboardSchema = z.object({
    show : z.boolean().default(false),
})

export const createQuestionSchema = z.object({
    title : z.string().min(1, { message: "Title is required" }),
    options : z.array(z.string()).min(2, { message: "Options are required" }),
    correctOptionIndex : z.number().min(0, { message: "Correct option index is required" }),
    order : z.number().min(0, { message: "Order is required" }),
    duration : z.number().min(1, { message: "Duration is required" }),
})

export const updateQuestionSchema = z.object({
    title : z.string().min(1, { message: "Title is required" }).optional(),
    options : z.array(z.string()).min(2, { message: "Options are required" }).optional(),
    correctOptionIndex : z.number().min(0, { message: "Correct option index is required" }).optional(),
    order : z.number().min(0, { message: "Order is required" }).optional(),
    duration : z.number().min(1, { message: "Duration is required" }).optional(),
})

export const answerQuestionSchema = z.object({
    selectedOption : z.string().min(1, { message: "Selected option is required" }),
    selectedOptionIndex : z.number().min(0, { message: "Selected option index is required" }),
    responseTimeMs : z.number().min(1, { message: "Response time is required" }),
})