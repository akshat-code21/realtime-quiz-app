import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { quizApi } from '@/api/apiClient';

export function JoinForm() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [alreadyJoinedQuizId, setAlreadyJoinedQuizId] = useState<string | null>(null);

    const mutation = useMutation({
        mutationFn: quizApi.joinQuiz,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quizzes'] });
        },
        onError: (error: any) => {
            if (error.response?.status === 409) {
                setAlreadyJoinedQuizId(error.response.data.quizId);
            } else {
                setError(error.message);
            }
        }
    })

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');

        if (!code.trim()) {
            setError('Quiz code is required');
            return;
        }
        if (code.trim().length !== 6) {
            setError('Quiz code must be 6 characters');
            return;
        }
        const res = await mutation.mutateAsync(code)
        console.log(res);
        navigate(`/quiz/${res.quizId}/live`);
    }

    if (alreadyJoinedQuizId) {
        return (
            <div className="animate-fade-in rounded-xl bg-warning/5 border border-warning/20 px-4 py-3 space-y-2">
                <p className="text-sm text-warning">You've already joined this quiz</p>
                <Button size="sm" onClick={() => navigate(`/quiz/${alreadyJoinedQuizId}/live`)}>
                    Go to Quiz
                </Button>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <Input
                label="Quiz Code"
                placeholder="e.g. ABC123"
                value={code}
                onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    setError('');
                }}
                className="text-center font-mono text-lg tracking-[0.25em] uppercase"
                maxLength={6}
                autoFocus
            />

            {error && (
                <div className="animate-fade-in rounded-xl bg-destructive/5 border border-destructive/20 px-4 py-3">
                    <p className="text-sm text-destructive">{error}</p>
                </div>
            )}

            <Button
                type="submit"
                size="lg"
                isLoading={mutation.isPending}
                className="w-full"
            >
                Join Session
            </Button>
        </form>
    );
}
