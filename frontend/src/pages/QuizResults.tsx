import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { ResultCard } from '@/components/ResultCard';
import { Button } from '@/components/ui/Button';
import { DashboardSkeleton } from '@/components/ui/Skeleton';
import { mockQuizzes, mockResults } from '@/data/mock';
import { ArrowLeft, Download, Users } from 'lucide-react';
import type { Quiz, QuestionResult } from '@/types';

export function QuizResults() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [results, setResults] = useState<QuestionResult[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            const found = mockQuizzes.find((q) => q.id === id);
            setQuiz(found ?? null);
            setResults(mockResults);
            setIsLoading(false);
        }, 700);
        return () => clearTimeout(timer);
    }, [id]);

    if (isLoading) {
        return (
            <AppLayout>
                <DashboardSkeleton />
            </AppLayout>
        );
    }

    if (!quiz) {
        return (
            <AppLayout>
                <div className="flex flex-col items-center justify-center pt-20 text-center">
                    <h2 className="text-lg font-semibold text-foreground">Quiz not found</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        This quiz doesn't exist or has been removed.
                    </p>
                    <Button variant="secondary" className="mt-4" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="mx-auto max-w-3xl space-y-8">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-foreground">
                                {quiz.title}
                            </h1>
                            <p className="mt-0.5 text-sm text-muted-foreground">
                                {quiz.description}
                            </p>
                        </div>
                    </div>
                    <Button variant="secondary" size="sm">
                        <Download className="h-3.5 w-3.5" />
                        Export
                    </Button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-3 gap-3">
                    <div className="card flex flex-col items-center py-4 text-center">
                        <span className="text-2xl font-bold text-foreground">
                            {results.length}
                        </span>
                        <span className="mt-0.5 text-xs text-muted-foreground">Questions</span>
                    </div>
                    <div className="card flex flex-col items-center py-4 text-center">
                        <span className="text-2xl font-bold text-primary">
                            <span className="inline-flex items-center gap-1">
                                <Users className="h-4 w-4" />
                                {quiz.participantCount}
                            </span>
                        </span>
                        <span className="mt-0.5 text-xs text-muted-foreground">
                            Participants
                        </span>
                    </div>
                    <div className="card flex flex-col items-center py-4 text-center">
                        <span className="text-2xl font-bold text-foreground">
                            {results.length > 0
                                ? Math.round(
                                    results.reduce((s, r) => s + r.totalResponses, 0) /
                                    results.length
                                )
                                : 0}
                        </span>
                        <span className="mt-0.5 text-xs text-muted-foreground">
                            Avg Responses
                        </span>
                    </div>
                </div>

                {/* Result cards */}
                <div className="space-y-4">
                    {results.map((result, idx) => (
                        <ResultCard key={result.questionId} result={result} index={idx} />
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
