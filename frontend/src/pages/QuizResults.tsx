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
            const found = mockQuizzes.find((q: any) => q.id === id);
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
                <div className="animate-fade-in-up flex flex-col items-center justify-center pt-24 text-center">
                    <h2 className="font-display text-xl font-bold text-foreground">Quiz not found</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        This quiz doesn't exist or has been removed.
                    </p>
                    <Button variant="secondary" className="mt-6" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Button>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout>
            <div className="mx-auto max-w-3xl space-y-10">
                {/* Header */}
                <div className="animate-fade-in-up flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3.5">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-all duration-200 hover:bg-muted hover:text-foreground hover:-translate-y-0.5 cursor-pointer"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </button>
                        <div>
                            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                                {quiz.title}
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground">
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
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: 'Questions', value: results.length },
                        { label: 'Participants', value: quiz.participantCount, icon: true },
                        {
                            label: 'Avg Responses',
                            value: results.length > 0
                                ? Math.round(
                                    results.reduce((s, r) => s + r.totalResponses, 0) / results.length
                                )
                                : 0,
                        },
                    ].map((stat, idx) => (
                        <div
                            key={stat.label}
                            className="card-elevated animate-fade-in-up group flex flex-col items-center py-6 text-center"
                            style={{ animationDelay: `${idx * 60}ms` }}
                        >
                            <span className="font-display text-2xl font-bold text-foreground transition-transform duration-300 group-hover:scale-110">
                                {stat.icon ? (
                                    <span className="inline-flex items-center gap-1.5 text-primary">
                                        <Users className="h-4 w-4" />
                                        {stat.value}
                                    </span>
                                ) : (
                                    stat.value
                                )}
                            </span>
                            <span className="mt-1 text-xs text-muted-foreground">{stat.label}</span>
                        </div>
                    ))}
                </div>

                {/* Result cards */}
                <div className="space-y-5">
                    {results.map((result, idx) => (
                        <div
                            key={result.questionId}
                            className="animate-fade-in-up"
                            style={{ animationDelay: `${idx * 80 + 200}ms` }}
                        >
                            <ResultCard result={result} index={idx} />
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
