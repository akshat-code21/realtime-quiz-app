import { useCallback, useEffect, useRef, useState } from "react";

export type WsEvent =
    // Server → Client
    | "quiz-started"
    | "quiz-ended"
    | "question-changed"
    | "answer-recorded"
    | "answer-submitted"
    | "error"
    // Client → Server
    | "start-quiz"
    | "end-quiz"
    | "change-question"
    | "submit-answer";

export interface WsMessage {
    event: WsEvent;
    data: any;
}

type ConnectionStatus = "connecting" | "connected" | "disconnected" | "error";
export const useQuizWebSocket = (quizId: string, token: string) => {
    const wsRef = useRef<WebSocket | null>(null);
    const [status, setStatus] = useState<ConnectionStatus>("disconnected");
    const handlersRef = useRef<Map<WsEvent, Set<(data: any) => void>>>(new Map());
    useEffect(() => {
        if (!quizId || !token) {
            setStatus("error")
            return;
        }
        const wsUrl = `${import.meta.env.VITE_WS_BASE_URL}/quiz/${quizId}?token=${token}`
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;
        setStatus("connecting")
        ws.onopen = () => {
            console.log("[WS] Connected to quiz : ", quizId);
            setStatus("connected")
        }
        ws.onmessage = (event) => {
            try {
                const message: WsMessage = JSON.parse(event.data);
                console.log("[WS] Received:", message.event, message.data);

                const handlers = handlersRef.current.get(message.event);
                handlers?.forEach((handler) => handler(message.data));
            } catch (error) {
                console.log("[WS] Raw message:", event.data);
            }
        }
        ws.onerror = (err) => {
            console.error("[WS] Error:", err);
            setStatus("error");
        }
        ws.onclose = () => {
            console.log("[WS] Closing WS: ");
            setStatus("disconnected")
            wsRef.current = null;
        }
        return () => {
            ws.close();
            wsRef.current = null;
            setStatus("disconnected")
        }
    }, [quizId, token])

    const sendEvent = useCallback((event: WsEvent, data?: any) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) {
            console.error("[WS] WebSocket is not open");
            return;
        }
        const message: WsMessage = {
            event,
            data,
        }
        console.log("[WS] Sending:", event, data);
        ws.send(JSON.stringify(message));
    }, [])

    const on = useCallback((event: WsEvent, handler: (data: any) => void) => {
        if (!handlersRef.current.has(event)) {
            handlersRef.current.set(event, new Set());
        }
        handlersRef.current.get(event)?.add(handler);
        return () => {
            handlersRef.current.get(event)?.delete(handler);
        };
    }, [])
    return { sendEvent, on, status };
}

