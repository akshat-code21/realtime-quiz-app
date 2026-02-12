import "dotenv/config";
import { JWT_SECRET } from "../config/config";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { answerService } from "../service/answerService";
import { quizService } from "../service/quizService";
type WebSocketData = {
  quizId: string;
  userId: string;
  socketId: string;
  role: "USER" | "ADMIN";
};
const activeConnections = new Map<String, Set<any>>();
const server = Bun.serve<WebSocketData>({
  port: 8080,

  // Handle regular HTTP requests
  fetch(request, server) {
    const url = new URL(request.url);
    // Upgrade HTTP connection to WebSocket when client requests it
    if (url.pathname.startsWith("/ws")) {
      const token = request.headers.get("Authorization")!.split(" ")[1];
      console.log(token);
      if (!token) {
        return new Response("JWT token not provided", { status: 403 });
      }
      const decoded = jwt.verify(token, JWT_SECRET as string);
      if (!decoded) {
        return new Response("Token not verified", { status: 403 });
      }
      const quizId = url.pathname.split("/")[3];
      const socketId = `${(decoded as JwtPayload).userId}-${Date.now()}-${Math.abs(Math.floor(Math.random() * 10000))}`;
      const upgraded = server.upgrade(request, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        data: {
          quizId: quizId!,
          userId: (decoded as JwtPayload).userId,
          socketId: socketId,
          role: (decoded as JwtPayload).role,
        },
      });

      if (upgraded) {
        // Connection successfully upgraded to WebSocket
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

      // PUBLIC EVENTS
      switch (data.event) {
        case "submit-answer": {
          const { questionId, selectedIdx, selectedOption, responseTimeMs } =
            data.data;

          const answer = await answerService.createAnswer(
            questionId,
            userId,
            selectedOption,
            selectedIdx,
            responseTimeMs,
          );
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
          break;
        }
        case "leaderboard-updated":
        case "leaderboard-shown":
        default:
          ws.send(
            JSON.stringify({
              event: "error",
              data: {
                message: `Unknown event: ${data.event}`,
              },
            }),
          );
      }

      // ADMIN RELATED EVENTS
      if (role !== "ADMIN") {
        ws.send(
          JSON.stringify({
            event: "error",
            data: {
              message: "NOT AN ADMIN",
            },
          }),
        );
        return;
      }
      switch (data.event) {
        case "start-quiz": {
          const sockets = activeConnections.get(quizId);
          sockets?.forEach((socket: Bun.ServerWebSocket<WebSocketData>) => {
            if (socket.data.socketId === socketId) {
              return;
            }
            const message = JSON.stringify({
              event: "quiz-started",
              data: {
                quizId: quizId,
                startTime: Date.now(),
              },
            });
            socket.send(message);
          });
          break;
        }
        case "end-quiz": {
          const sockets = activeConnections.get(quizId);
          sockets?.forEach((socket: Bun.ServerWebSocket<WebSocketData>) => {
            if (socket.data.socketId === socketId) {
              return;
            }
            const message = JSON.stringify({
              event: "quiz-ended",
              data: {
                quizId: quizId,
                startTime: Date.now(),
              },
            });
            socket.send(message);
          });
          break;
        }
        case "change-question": {
          const sockets = activeConnections.get(quizId);
          sockets?.forEach((socket: Bun.ServerWebSocket<WebSocketData>) => {
            socket.send(
              JSON.stringify({
                event: "question-changed",
                data: {
                  questionId: data.data.questionId,
                  questionOrder: data.data.questionOrder,
                  question: {
                    id: data.data.question.id,
                    title: data.data.question.title,
                    options: data.data.question.options,
                    duration: data.data.question.duration,
                  },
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
              data: {
                message: `Unknown event: ${data.event}`,
              },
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
