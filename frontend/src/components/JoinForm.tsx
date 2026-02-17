import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useLoadingState } from '@/hooks/useLoadingState';

export function JoinForm() {
    const navigate = useNavigate();
    const { isLoading, withLoading } = useLoadingState(800);

    const [code, setCode] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');

        if (!code.trim()) {
            setError('Quiz code is required');
            return;
        }
        if (!name.trim()) {
            setError('Your name is required');
            return;
        }
        if (code.trim().length !== 6) {
            setError('Quiz code must be 6 characters');
            return;
        }

        await withLoading(() => {
            // Mock: navigate to the first mock quiz
            navigate('/quiz/quiz-1');
        });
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
            <Input
                label="Your Name"
                placeholder="How should we call you?"
                value={name}
                onChange={(e) => {
                    setName(e.target.value);
                    setError('');
                }}
            />

            {error && (
                <div className="animate-fade-in rounded-xl bg-destructive/5 border border-destructive/20 px-4 py-3">
                    <p className="text-sm text-destructive">{error}</p>
                </div>
            )}

            <Button
                type="submit"
                size="lg"
                isLoading={isLoading}
                className="w-full"
            >
                Join Session
            </Button>
        </form>
    );
}
