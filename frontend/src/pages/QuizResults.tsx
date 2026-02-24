import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { ResultCard } from '@/components/ResultCard';
import { Button } from '@/components/ui/Button';
import { DashboardSkeleton } from '@/components/ui/Skeleton';
import { ArrowLeft, Download, Users } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { quizApi } from '@/api/apiClient';

export function QuizResults() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const query = useQuery({
        queryKey: ["results", id],
        queryFn: () => quizApi.getQuizResults(id as string),
        staleTime: Infinity
    })

    if (query.isPending) {
        return (
            <AppLayout>
                <DashboardSkeleton />
            </AppLayout>
        );
    }

    if (query.isError) {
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
                <div className="animate-fade-in-up flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3.5">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-all duration-200 hover:bg-muted hover:text-foreground hover:-translate-y-0.5 cursor-pointer"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </button>
                        <div>
                            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                                {query.data.results.title}
                            </h1>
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
                        { label: 'Questions', value: query.data.results.questions.length },
                        { label: 'Participants', value: query.data.results.participantCount, icon: true },
                        {
                            label: 'Avg Responses',
                            value: query.data.results.questions.length > 0
                                ? Math.round(
                                    query.data.results.questions.reduce((s: any, r: any) => s + r.totalResponses, 0) / query.data.results.questions.length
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
                    {query.data.results.questions.map((result: any, idx: number) => (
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
