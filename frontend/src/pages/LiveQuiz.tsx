import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { QuestionOption } from '@/components/QuestionOption';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { QuestionSkeleton } from '@/components/ui/Skeleton';
import { useCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';
import { Clock, Users, ChevronRight, Trophy, ArrowLeft } from 'lucide-react';
import type { Participant } from '@/types';
import { useQuery } from '@tanstack/react-query';
import { quizApi } from '@/api/apiClient';

type LivePhase = 'lobby' | 'question' | 'revealed' | 'finished';

export function LiveQuiz() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [phase, setPhase] = useState<LivePhase>('lobby');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [score, setScore] = useState(0);
    // useEffect(() => {
    //     const timer = setTimeout(() => {
    //         const found = mockQuizzes.find((q) => q.id === id);
    //         setQuiz(found ?? null);
    //         setIsLoading(false);
    //     }, 600);
    //     return () => clearTimeout(timer);
    // }, [id]);
    const query = useQuery({
        queryKey: ["quiz", id],
        queryFn: () => quizApi.getQuizDetails(id!),
        enabled: !!id,
        staleTime: Infinity
    })

    const participantsQuery = useQuery({
        queryKey: ["participants", id],
        queryFn: () => quizApi.getAllParticipants(id!, 10, 0),
        enabled: !!id,
        staleTime: 45 * 1000,
        refetchInterval: 2 * 1000
    })

    const currentQuestion = query.data?.quiz.questions[currentIndex];
    const isLastQuestion = query.data ? currentIndex >= query.data.quiz.questions.length - 1 : false;
    const { timeRemaining, start: startTimer, reset: resetTimer } = useCountdown(
        currentQuestion?.timeLimit ?? 20
    );

    useEffect(() => {
        if (timeRemaining === 0 && phase === 'question') {
            setPhase('revealed');
        }
    }, [timeRemaining, phase]);

    const startQuiz = useCallback(() => {
        setPhase('question');
        setSelectedOption(null);
        resetTimer(query.data?.quiz.questions[0]?.timeLimit);
        startTimer();
    }, [query.data, resetTimer, startTimer]);

    function handleSelectOption(optionId: string) {
        if (phase !== 'question' || selectedOption) return;
        setSelectedOption(optionId);

        if (currentQuestion?.type === 'mcq') {
            const selected = currentQuestion.options.find((o: any) => o.id === optionId);
            if (selected?.isCorrect) {
                setScore((prev) => prev + Math.max(100, timeRemaining * 10));
            }
        }

        setTimeout(() => {
            setPhase('revealed');
        }, 800);
    }

    function handleNext() {
        if (isLastQuestion) {
            setPhase('finished');
            return;
        }

        const nextIndex = currentIndex + 1;
        setCurrentIndex(nextIndex);
        setSelectedOption(null);
        setPhase('question');

        const nextQuestion = query.data?.quiz.questions[nextIndex];
        resetTimer(nextQuestion?.timeLimit);
        startTimer();
    }

    if (query.isPending) {
        return (
            <AppLayout>
                <QuestionSkeleton />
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

    if (phase === 'lobby') {
        return (
            <AppLayout>
                <div className="mx-auto max-w-lg pt-10 text-center">
                    <div className="animate-fade-in-up">
                        <Badge variant="success" className="mb-5">
                            Ready to start
                        </Badge>
                        <h1 className="font-display mb-3 text-3xl font-bold tracking-tight text-foreground">
                            {query.data.title}
                        </h1>
                        <p className="mb-2 text-sm text-muted-foreground">{query.data.description}</p>
                        <p className="mb-10 font-mono text-xs tracking-[0.3em] text-muted-foreground/50">
                            Code: {query.data.quiz.joinCode}
                        </p>
                    </div>

                    <div className="animate-fade-in-up card-elevated mb-10" style={{ animationDelay: '100ms' }}>
                        <div className="mb-4 flex items-center justify-between">
                            <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                <Users className="h-3.5 w-3.5" />
                                Participants ({participantsQuery.data?.participants.length})
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            {participantsQuery.data?.participants.map((p: Participant, idx: number) => (
                                <div
                                    key={p.id}
                                    className="animate-scale-in flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2"
                                    style={{ animationDelay: `${200 + idx * 50}ms` }}
                                >
                                    <Avatar name={p.name} size="sm" />
                                    <span className="text-xs font-medium text-foreground">
                                        {p.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="animate-fade-in-up flex flex-col items-center gap-4" style={{ animationDelay: '200ms' }}>
                        <Button size="lg" onClick={startQuiz} className="px-14">
                            Start Quiz
                        </Button>
                        <span className="text-xs text-muted-foreground">
                            {query.data.quiz.questions.length} questions · ~
                            {Math.ceil(
                                query.data.quiz.questions.reduce((s: any, q: any) => s + q.duration, 0) / 60
                            )}{' '}
                            min
                        </span>
                    </div>
                </div>
            </AppLayout>
        );
    }

    if (phase === 'finished') {
        return (
            <AppLayout>
                <div className="mx-auto max-w-lg pt-16 text-center">
                    <div className="animate-scale-in mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-lg shadow-primary/10">
                        <Trophy className="h-10 w-10" />
                    </div>
                    <h1 className="animate-fade-in-up font-display mb-3 text-3xl font-bold tracking-tight text-foreground">
                        Quiz Complete!
                    </h1>
                    <p className="animate-fade-in-up mb-1 text-sm text-muted-foreground" style={{ animationDelay: '50ms' }}>
                        You scored
                    </p>
                    <p className="animate-fade-in-up font-display mb-10 text-5xl font-bold text-primary" style={{ animationDelay: '100ms' }}>
                        {score}
                    </p>

                    <div className="animate-fade-in-up card-elevated mb-10" style={{ animationDelay: '150ms' }}>
                        <h3 className="mb-4 text-sm font-semibold text-foreground">Leaderboard</h3>
                        <div className="space-y-2.5">
                            {participantsQuery.data?.participants
                                .sort((a: Participant, b: Participant) => b.score - a.score)
                                .slice(0, 5)
                                .map((p: Participant, idx: number) => (
                                    <div
                                        key={p.id}
                                        className="animate-fade-in-up flex items-center gap-3 rounded-xl bg-muted/40 px-4 py-3"
                                        style={{ animationDelay: `${200 + idx * 60}ms` }}
                                    >
                                        <span
                                            className={cn(
                                                'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                                                idx === 0
                                                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/30'
                                                    : 'bg-muted text-muted-foreground'
                                            )}
                                        >
                                            {idx + 1}
                                        </span>
                                        <Avatar name={p.name} size="sm" />
                                        <span className="flex-1 text-left text-sm font-medium text-foreground">
                                            {p.name}
                                        </span>
                                        <span className="font-mono text-sm font-bold text-foreground">
                                            {p.score}
                                        </span>
                                    </div>
                                ))}
                        </div>
                    </div>

                    <div className="animate-fade-in-up flex items-center justify-center gap-3" style={{ animationDelay: '400ms' }}>
                        <Button variant="secondary" onClick={() => navigate('/dashboard')}>
                            Dashboard
                        </Button>
                        <Button onClick={() => navigate(`/quiz/${query.data.id}/results`)}>
                            View Results
                        </Button>
                    </div>
                </div>
            </AppLayout>
        );
    }

    // Question / Revealed phase
    const timerPercentage = currentQuestion ? (timeRemaining / currentQuestion.timeLimit) * 100 : 0;

    return (
        <AppLayout>
            <div className="mx-auto max-w-2xl">
                {/* Progress bar */}
                <div className="animate-fade-in-down mb-8 flex items-center gap-3">
                    <span className="text-xs font-semibold text-muted-foreground">
                        {currentIndex + 1}/{query.data.questions.length}
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                            style={{
                                width: `${((currentIndex + 1) / query.data.questions.length) * 100}%`,
                            }}
                        />
                    </div>
                </div>

                {/* Timer */}
                <div className="animate-fade-in mb-10 flex items-center justify-center">
                    <div className="relative">
                        {/* Circular timer background */}
                        <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                            <circle
                                cx="40"
                                cy="40"
                                r="36"
                                fill="none"
                                stroke="var(--muted)"
                                strokeWidth="4"
                            />
                            <circle
                                cx="40"
                                cy="40"
                                r="36"
                                fill="none"
                                stroke={timeRemaining <= 5 && phase === 'question' ? 'var(--destructive)' : 'var(--primary)'}
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 36}`}
                                strokeDashoffset={`${2 * Math.PI * 36 * (1 - timerPercentage / 100)}`}
                                className="transition-all duration-1000 ease-linear"
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                <span
                                    className={cn(
                                        'font-display text-xl font-bold tabular-nums',
                                        timeRemaining <= 5 && phase === 'question'
                                            ? 'text-destructive'
                                            : 'text-foreground'
                                    )}
                                >
                                    {timeRemaining}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Question */}
                {currentQuestion && (
                    <div className="space-y-8">
                        <div className="animate-fade-in-up text-center">
                            <Badge variant="outline" className="mb-4">
                                {currentQuestion.type === 'mcq'
                                    ? 'Multiple Choice'
                                    : currentQuestion.type === 'poll'
                                        ? 'Poll'
                                        : 'Word Cloud'}
                            </Badge>
                            <h2 className="font-display text-2xl font-bold text-foreground">
                                {currentQuestion.title}
                            </h2>
                        </div>

                        {currentQuestion.type === 'word-cloud' ? (
                            <div className="animate-fade-in-up mx-auto max-w-md" style={{ animationDelay: '100ms' }}>
                                <div className="card-elevated text-center p-8">
                                    <input
                                        placeholder="Type your answer..."
                                        className="input-field text-center text-lg"
                                        disabled={phase === 'revealed'}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && phase === 'question') {
                                                setPhase('revealed');
                                            }
                                        }}
                                    />
                                    {phase === 'question' && (
                                        <p className="mt-3 text-xs text-muted-foreground">
                                            Press Enter to submit
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                                {currentQuestion.options.map((option: any, idx: any) => (
                                    <div
                                        key={option.id}
                                        className="animate-fade-in-up"
                                        style={{ animationDelay: `${idx * 60 + 100}ms` }}
                                    >
                                        <QuestionOption
                                            option={option}
                                            index={idx}
                                            isSelected={selectedOption === option.id}
                                            isRevealed={phase === 'revealed'}
                                            disabled={phase === 'revealed' || !!selectedOption}
                                            onSelect={handleSelectOption}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Next / Finish */}
                        {phase === 'revealed' && (
                            <div className="animate-fade-in-up flex justify-center pt-4">
                                <Button onClick={handleNext} size="lg">
                                    {isLastQuestion ? (
                                        <>
                                            <Trophy className="h-4 w-4" />
                                            See Results
                                        </>
                                    ) : (
                                        <>
                                            Next
                                            <ChevronRight className="h-4 w-4" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
