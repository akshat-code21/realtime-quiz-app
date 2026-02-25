import { answerService } from "../service/answerService";
import { quizService } from "../service/quizService";
import { verifyToken } from "@clerk/express";
import { findOrCreateUser } from "../middleware";
import { client } from "../models/prisma";
import { questionService } from "../service/questionService";

type WebSocketData = {
  quizId: string;
  userId: string;
  socketId: string;
  role: "USER" | "ADMIN";
};
const activeConnections = new Map<String, Set<any>>();
const server = Bun.serve<WebSocketData>({
  port: 8080,

  async fetch(request: Request, server) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/ws")) {
      const token = url.searchParams.get("token");
      if (!token) {
        return new Response("Token not provided. Pass ?token=<clerkSessionToken>", { status: 401 });
      }

      let userId: string;
      try {
        const payload = await verifyToken(token, {
          secretKey: process.env.CLERK_SECRET_KEY,
        });
        userId = payload.sub;
      } catch (err) {
        return new Response("Invalid or expired token", { status: 401 });
      }

      let user;
      try {
        user = await findOrCreateUser(userId);
      } catch (err) {
        console.error("Database or Clerk error when finding user:", err);
        return new Response(JSON.stringify({ error: "Internal Server Error during user fetch" }), { status: 500 });
      }

      const quizId = url.pathname.split("/")[3];
      const socketId = `${userId}-${Date.now()}-${Math.abs(Math.floor(Math.random() * 10000))}`;

      const upgraded = server.upgrade(request, {
        data: {
          quizId: quizId!,
          userId: userId,
          socketId: socketId,
          role: user.role as "USER" | "ADMIN",
        },
      });

      if (upgraded) {
        return undefined;
      }
      return new Response("WebSocket upgrade failed", { status: 400 });
    }

    return new Response("WebSocket server running. Connect to /ws");
  },

  // WebSocket event handlers
  websocket: {
    data: {} as WebSocketData,
    // Called when a new WebSocket connection is established
    async open(ws) {
      const { userId, quizId, socketId } = ws.data;
      console.log(userId);
      console.log(quizId);
      console.log(socketId);
      const checkIfQuizExists = await quizService.checkQuizExists(
        quizId as string,
      );
      if (!checkIfQuizExists) {
        ws.close(1008, "Quiz does not exist");
        return;
      }
      if (activeConnections.has(quizId)) {
        activeConnections.get(quizId)?.add(ws);
      } else {
        activeConnections.set(quizId, new Set());
        activeConnections.get(quizId)?.add(ws);
      }
      let sockets = activeConnections.get(quizId);
      sockets?.forEach((socket) => {
        socket.send(`user with userId : ${userId} has joined`);
      });
      console.log("Client connected");
    },

    // Called when a message is received from the client
    async message(ws, message) {
      console.log("Received:", message);
      const data = JSON.parse(message.toString());
      const { role, quizId, socketId, userId } = ws.data;

      // ── PUBLIC EVENTS (any role) ──
      if (data.event === "submit-answer") {
        const { questionId, selectedIdx, selectedOption, responseTimeMs } =
          data.data;

        const answer = await answerService.createAnswer(
          questionId,
          userId,
          selectedOption,
          selectedIdx,
          responseTimeMs,
        );

        // Always increment totalQuestions for any submitted answer
        // Only increment correctCount and totalScore for correct answers
        await client.userQuizScore.upsert({
          where: {
            userId_quizId: {
              userId,
              quizId
            }
          },
          create: {
            userId,
            quizId,
            totalScore: answer.isCorrect ? 100 : 0,
            correctCount: answer.isCorrect ? 1 : 0,
            totalQuestions: 1,
            percentage: 0
          },
          update: {
            totalScore: answer.isCorrect ? { increment: 100 } : undefined,
            correctCount: answer.isCorrect ? { increment: 1 } : undefined,
            totalQuestions: { increment: 1 },
          }
        })


        ws.send(
          JSON.stringify({
            event: "answer-recorded",
            data: {
              answerId: answer.id,
              isCorrect: answer.isCorrect,
            },
          }),
        );
        const sockets = activeConnections.get(quizId);
        sockets?.forEach((socket: Bun.ServerWebSocket<WebSocketData>) => {
          if (socket.data.role === "ADMIN") {
            socket.send(
              JSON.stringify({
                event: "answer-submitted",
                data: {
                  userId: userId,
                  questionId,
                  isCorrect: answer.isCorrect,
                  responseTimeMs: responseTimeMs,
                },
              }),
            );
          }
        });
        return; // Done — don't fall through to admin events
      }

      // ── ADMIN EVENTS (admin only) ──
      if (role !== "ADMIN") {
        ws.send(
          JSON.stringify({
            event: "error",
            data: { message: "NOT AN ADMIN" },
          }),
        );
        return;
      }

      switch (data.event) {
        case "start-quiz": {
          const sockets = activeConnections.get(quizId);
          sockets?.forEach((socket: Bun.ServerWebSocket<WebSocketData>) => {
            if (socket.data.socketId === socketId) return;
            socket.send(
              JSON.stringify({
                event: "quiz-started",
                data: {
                  quizId: quizId,
                  startTime: Date.now(),
                },
              }),
            );
          });
          break;
        }
        case "end-quiz": {
          const sockets = activeConnections.get(quizId);
          sockets?.forEach((socket: Bun.ServerWebSocket<WebSocketData>) => {
            if (socket.data.socketId === socketId) return;
            socket.send(
              JSON.stringify({
                event: "quiz-ended",
                data: {
                  quizId: quizId,
                  endTime: Date.now(),
                },
              }),
            );
          });
          break;
        }
        case "change-question": {
          const sockets = activeConnections.get(quizId);
          const questions = await questionService.getAllQuestionsForQuiz(quizId);
          const questionIdx = questions.findIndex(question => question.id === data.data.questionId) ?? -1 ;
          sockets?.forEach((socket: Bun.ServerWebSocket<WebSocketData>) => {
            socket.send(
              JSON.stringify({
                event: "question-changed",
                data: {
                  questionId: data.data.questionId,
                  questionOrder: data.data.questionOrder,
                  questionIndex: questionIdx
                },
              }),
            );
          });
          break;
        }
        default:
          ws.send(
            JSON.stringify({
              event: "error",
              data: { message: `Unknown admin event: ${data.event}` },
            }),
          );
      }
    },

    // Called when the connection is closed
    close(ws, code, reason) {
      const { quizId, socketId } = ws.data;
      activeConnections.get(quizId)?.delete(ws);
      console.log(`Client disconnected : ${code} - ${reason}`);
    },
    drain(ws) {
      console.log("Socket drained, ready for more data");
    },
  },
});

console.log(`WebSocket server running at ws://localhost:${server.port}`);
