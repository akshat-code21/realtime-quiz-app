import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useLoadingState } from '@/hooks/useLoadingState';
import { mockQuizzes } from '@/data/mock';

export function JoinForm() {
    const [code, setCode] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const { isLoading, withLoading } = useLoadingState(800);
    const navigate = useNavigate();

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');

        if (!code.trim()) {
            setError('Enter a quiz code');
            return;
        }
        if (!name.trim()) {
            setError('Enter your name');
            return;
        }

        await withLoading(() => {
            const quiz = mockQuizzes.find(
                (q) => q.code.toLowerCase() === code.trim().toLowerCase()
            );
            if (!quiz) {
                setError('Quiz not found. Check the code and try again.');
                return;
            }
            navigate(`/quiz/${quiz.id}/live?participant=${encodeURIComponent(name.trim())}`);
        });
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
                label="Quiz Code"
                placeholder="e.g. JS2024"
                value={code}
                onChange={(e) => {
                    setCode(e.target.value.toUpperCase());
                    setError('');
                }}
                maxLength={8}
                className="text-center font-mono text-lg tracking-widest"
                autoComplete="off"
            />
            <Input
                label="Your Name"
                placeholder="Enter your display name"
                value={name}
                onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                }}
                maxLength={30}
            />
            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}
            <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={isLoading}
                className="w-full"
            >
                Join Quiz
            </Button>
        </form>
    );
}
