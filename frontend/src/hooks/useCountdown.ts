import { useState, useEffect, useCallback } from 'react';

export function useCountdown(initialSeconds: number, autoStart = false) {
    const [timeRemaining, setTimeRemaining] = useState(initialSeconds);
    const [isRunning, setIsRunning] = useState(autoStart);

    useEffect(() => {
        if (!isRunning || timeRemaining <= 0) return;

        const interval = setInterval(() => {
            setTimeRemaining((prev) => {
                if (prev <= 1) {
                    setIsRunning(false);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isRunning, timeRemaining]);

    const start = useCallback(() => setIsRunning(true), []);
    const pause = useCallback(() => setIsRunning(false), []);
    const reset = useCallback((seconds?: number) => {
        setTimeRemaining(seconds ?? initialSeconds);
        setIsRunning(false);
    }, [initialSeconds]);

    return { timeRemaining, isRunning, start, pause, reset };
}
