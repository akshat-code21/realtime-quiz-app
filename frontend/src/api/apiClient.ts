import axios from "axios"
import type { CreateQuizData, QuestionData, SubmitAnswerData, UpdateQuestionData, UpdateQuizData } from "./types"

export const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL + "/api/v1",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
})

let tokenGetter: (() => Promise<string | null>) | null = null;

export const setTokenGetter = (getter: () => Promise<string | null>) => {
    tokenGetter = getter;
};

apiClient.interceptors.request.use(async (config) => {
    if (tokenGetter) {
        const token = await tokenGetter();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

export const quizApi = {
    createQuiz: async (newQuizData: CreateQuizData) => {
        const res = await apiClient.post("/quizzes", newQuizData)
        return res.data
    },
    getAdminQuizzes: async () => {
        const res = await apiClient.get('/quizzes/admin')
        return res.data
    },
    getAllQuizzes: async () => {
        const res = await apiClient.get('/quizzes')
        return res.data.quizzes
    },
    getQuizDetails: async (quizId: string) => {
        const res = await apiClient.get(`/quizzes/${quizId}`)
        return res.data
    },
    updateQuizDetails: async (quizId: string, updateQuizData: UpdateQuizData) => {
        const res = await apiClient.patch(`/quizzes/${quizId}`, updateQuizData)
        return res.data
    },
    startQuiz: async (quizId: string) => {
        const res = await apiClient.post(`/quizzes/${quizId}/start`, {})
        return res.data
    },
    moveToNextQuestion: async (quizId: string) => {
        const res = await apiClient.post(`/quizzes/${quizId}/next-question`, {})
        return res.data
    },
    endQuiz: async (quizId: string) => {
        const res = await apiClient.post(`/quizzes/${quizId}/end`, {})
        return res.data
    },
    joinQuiz: async (joinCode: string) => {
        const res = await apiClient.post(`/quizzes/join`, {
            joinCode
        })
        return res.data
    },
    getAllParticipants: async (quizId: string, limit: number, offset: number) => {
        const res = await apiClient.get(`/quizzes/${quizId}/participants`, {
            params: {
                limit,
                offset
            }
        })
        return res.data
    },
    submitAnswer: async (quizId: string, questionId: string, submitAnswerData: SubmitAnswerData) => {
        const res = await apiClient.post(`/quizzes/${quizId}/questions/${questionId}/answer`, submitAnswerData)
        return res.data
    },
    getAnswers: async (quizId: string, questionId?: string) => {
        if (questionId) {
            const res = await apiClient.get(`/quizzes/${quizId}/my-answers`, {
                params: {
                    questionId
                }
            })
            return res.data
        }
        const res = await apiClient.get(`/quizzes/${quizId}/my-answers`)
        return res.data
    },
    getAllAnswersOfUsers: async (quizId: string, limit: number, offset: number) => {
        const res = await apiClient.get(`/quizzes/${quizId}/answers`, {
            params: {
                limit,
                offset
            }
        })
        return res.data
    },
    getAnswersOfParticularQuestion: async (quizId: string, questionId: string, userId?: string) => {
        if (userId) {
            const res = await apiClient.get(`/quizzes/${quizId}/answers`, {
                params: {
                    questionId,
                    userId
                }
            })
            return res.data
        }

        const res = await apiClient.get(`/quizzes/${quizId}/answers`, {
            params: {
                questionId
            }
        })
        return res.data
    },
    deleteQuestion: async (quizId: string, questionId: string) => {
        const res = await apiClient.delete(`/quizzes/${quizId}/questions/${questionId}`)
        return res.data
    },
    deleteQuiz: async (quizId: string,) => {
        const res = await apiClient.delete(`/quizzes/${quizId}`)
        return res.data
    },
    getQuizResults: async (quizId: string) => {
        const res = await apiClient.get(`/quizzes/${quizId}/results`)
        return res.data
    },
    getLeaderboard: async (quizId: string) => {
        const res = await apiClient.get(`/quizzes/${quizId}/leaderboard`)
        console.log(res);
        return res.data
    },
    getMyScore: async (quizId: string) => {
        const res = await apiClient.get(`/quizzes/${quizId}/my-score`)
        console.log(res);
        return res.data
    }
}

export const questionApi = {
    addQuestion: async (quizId: string, questionData: QuestionData) => {
        const res = await apiClient.post(`/quizzes/${quizId}/questions`, questionData)
        return res.data
    },
    getAllQuestions: async (quizId: string) => {
        const res = await apiClient.get(`/quizzes/${quizId}/questions`)
        return res.data;
    },
    updateQuestion: async (quizId: string, questionId: string, updateQuestionData: UpdateQuestionData) => {
        const res = await apiClient.patch(`/quizzes/${quizId}/questions/${questionId}`, updateQuestionData)
        return res.data;
    }
}