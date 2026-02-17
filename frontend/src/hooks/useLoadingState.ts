import { useState, useCallback } from 'react';

export function useLoadingState(delay = 1200) {
    const [isLoading, setIsLoading] = useState(false);

    const withLoading = useCallback(
        async <T>(fn: () => Promise<T> | T): Promise<T> => {
            setIsLoading(true);
            try {
                const result = await new Promise<T>((resolve) => {
                    setTimeout(async () => {
                        const res = await fn();
                        resolve(res);
                    }, delay);
                });
                return result;
            } finally {
                setIsLoading(false);
            }
        },
        [delay]
    );

    return { isLoading, setIsLoading, withLoading };
}
