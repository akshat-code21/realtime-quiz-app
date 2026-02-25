import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { QuestionOption } from '@/components/QuestionOption';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { QuestionSkeleton, Skeleton } from '@/components/ui/Skeleton';
import { useCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';
import { Clock, Users, ChevronRight, Trophy, ArrowLeft } from 'lucide-react';
import type { Leaderboard, Participant } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { quizApi } from '@/api/apiClient';
import { useAuth } from '@clerk/clerk-react';
import { useQuizWebSocket } from "@/hooks/useQuizWebSocket"


type LivePhase = 'lobby' | 'question' | 'revealed' | 'finished';

export function LiveQuiz() {
    const { userId, getToken } = useAuth();
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [phase, setPhase] = useState<LivePhase>('lobby');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [currentQuestion, setCurrentQuestion] = useState<any | null>();
    const hasAutoStarted = useRef(false);
    const queryClient = useQueryClient();
    const query = useQuery({
        queryKey: ["quiz", id],
        queryFn: () => quizApi.getQuizDetails(id!),
        enabled: !!id,
        staleTime: Infinity
    })
    const queryDataRef = useRef(query.data);
    queryDataRef.current = query.data;

    const isAdmin = query.data?.quiz.adminId === userId;

    const participantsQuery = useQuery({
        queryKey: ["participants", id],
        queryFn: () => quizApi.getAllParticipants(id!, 10, 0),
        enabled: !!id && isAdmin,
        staleTime: 45 * 1000,
        refetchInterval: 2 * 1000
    })

    const leaderboardQuery = useQuery({
        queryKey: ["leaderboard", id],
        queryFn: () => quizApi.getLeaderboard(id!),
        enabled: !!id,
        refetchInterval: phase === 'finished' ? false : 2 * 1000,
    });

    const scoreQuery = useQuery({
        queryKey: ["score", id],
        queryFn: () => quizApi.getMyScore(id!),
        enabled: !!id,
        staleTime: Infinity,
        refetchInterval: phase === 'finished' ? false : 2 * 1000,
    })

    const mutation = useMutation({
        mutationFn: quizApi.startQuiz,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["quiz", id] });
        }
    })

    const moveToNextQuestionMutation = useMutation({
        mutationFn: quizApi.moveToNextQuestion,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["quiz", id] });
        }
    })

    const endQuizMutation = useMutation({
        mutationFn: quizApi.endQuiz,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["quiz", id] });
            queryClient.invalidateQueries({ queryKey: ["quizzes"] })
        }
    })

    // currentQuestion is always set explicitly — from WS events or late-join logic.
    // No index-sync useEffect needed; that would create a dual source of truth.

    // Late-join: if quiz is already ACTIVE when the page loads, auto-start
    useEffect(() => {
        if (!query.data || hasAutoStarted.current) return;
        const quiz = query.data.quiz;
        if (quiz.status === "ACTIVE") {
            hasAutoStarted.current = true;
            const q = quiz.currentQuestion ?? quiz.questions[0];
            const idx = quiz.questions.findIndex((qq: any) => qq.id === q?.id);
            setCurrentQuestion(q);
            setCurrentIndex(idx >= 0 ? idx : 0);
            setPhase("question");
            resetTimer(q?.duration ?? 20);
            startTimer();
        } else if (quiz.status === "COMPLETED") {
            setPhase("finished");
        }
    }, [query.data]);

    const isLastQuestion = query.data ? currentIndex >= query.data.quiz.questions.length - 1 : false;
    const { timeRemaining, start: startTimer, reset: resetTimer } = useCountdown(
        currentQuestion?.duration ?? 20
    );

    useEffect(() => {
        getToken().then(setToken)
    }, [getToken])

    const { sendEvent, on, status } = useQuizWebSocket(id!, token!);

    useEffect(() => {
        const unsubStart = on("quiz-started", (data) => {
            console.log("Quiz started!", data);
            hasAutoStarted.current = true;
            const firstQ = queryDataRef.current?.quiz.questions[0];
            if (firstQ) {
                setCurrentQuestion(firstQ);
                setPhase("question");
                resetTimer(firstQ.duration);
                startTimer();
            }
            queryClient.invalidateQueries({ queryKey: ["quiz", id] });
        });

        const unsubQuestion = on("question-changed", (data) => {
            // Look up the full question from the preloaded REST array by ID.
            // WS only carries questionId — correctOptionIndex never travels over the wire.
            const questions = queryDataRef.current?.quiz.questions ?? [];
            // const idx = questions.findIndex((q: any) => q.id === data.questionId);
            const idx = data.questionIndex;
            if(idx < 0 || idx >= questions.length) return;
            const fullQuestion = questions[idx];
            setCurrentQuestion(fullQuestion);
            setCurrentIndex(idx);
            setSelectedOption(null);
            setPhase("question");
            resetTimer(fullQuestion.duration);
            startTimer();
        });

        const unsubEnd = on("quiz-ended", (data) => {
            console.log("Quiz ended!", data);
            setPhase("finished");
        });

        const unsubAnswer = on("answer-recorded", (data) => {
            console.log("Answer recorded:", data);
            setPhase("revealed");
        });

        return () => {
            unsubStart();
            unsubQuestion();
            unsubEnd();
            unsubAnswer();
        };
    }, [on, id, resetTimer, startTimer]);


    useEffect(() => {
        if (timeRemaining === 0 && phase === 'question') {
            setPhase('revealed');
        }
    }, [timeRemaining, phase]);

    const startQuiz = useCallback(() => {
        mutation.mutate(id!);
        sendEvent("start-quiz");
        setPhase("question");
        setSelectedOption(null);
        resetTimer(query.data?.quiz.questions[0]?.duration);
        startTimer();
    }, [query.data, resetTimer, startTimer, sendEvent, mutation, id]);

    function handleSelectOption(optionIndex: number) {
        if (phase !== "question" || selectedOption !== null || isAdmin) return;
        setSelectedOption(optionIndex);

        const optionText = currentQuestion.options[optionIndex];

        sendEvent("submit-answer", {
            questionId: currentQuestion.id,
            selectedIdx: optionIndex,
            selectedOption: optionText,
            responseTimeMs: (currentQuestion.duration - timeRemaining) * 1000,
        });
    }


    function handleNext() {
        if (isLastQuestion) {
            sendEvent("end-quiz");
            endQuizMutation.mutate(id!);
            setPhase("finished");
            return;
        }

        const nextQuestion = query.data?.quiz.questions[currentIndex + 1];
        if (!nextQuestion) return;

        // Send only the ID — the question-changed handler (shared with participants)
        // looks up the full question locally, so correctOptionIndex never goes over WS.
        sendEvent("change-question", {
            questionId: nextQuestion.id,
            questionOrder: nextQuestion.order,
            questionIndex: currentIndex + 1,
        });

        moveToNextQuestionMutation.mutate(id!);
    }

    function handleEndQuiz() {
        sendEvent("end-quiz");
        endQuizMutation.mutate(id!);
        setPhase("finished");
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
                            {query.data.quiz.title}
                        </h1>
                        <p className="mb-2 text-sm text-muted-foreground">{query.data.quiz.description}</p>
                        <p className="mb-10 font-mono text-xs tracking-[0.3em] text-muted-foreground/50">
                            Code: {query.data.quiz.joinCode}
                        </p>
                    </div>

                    {isAdmin && <div className="animate-fade-in-up card-elevated mb-10" style={{ animationDelay: '100ms' }}>
                        <div className="mb-4 flex items-center justify-between">
                            <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                <Users className="h-3.5 w-3.5" />
                                Participants ({participantsQuery.data?.participants.length ?? 0})
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            {participantsQuery.data?.participants.map((p: Participant, idx: number) => (
                                <div
                                    key={p.id}
                                    className="animate-scale-in flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2"
                                    style={{ animationDelay: `${200 + idx * 50}ms` }}
                                >
                                    <Avatar name={p.User?.name ?? 'Unknown'} size="sm" />
                                    <span className="text-xs font-medium text-foreground">
                                        {p.User?.name ?? 'Unknown'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>}

                    <div className="animate-fade-in-up flex flex-col items-center gap-4" style={{ animationDelay: '200ms' }}>
                        {isAdmin ? (
                            <Button size="lg" onClick={startQuiz} className="px-14">
                                Start Quiz
                            </Button>
                        ) : (
                            <div className="flex flex-col items-center gap-2">
                                <div className="h-8 w-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
                                <p className="text-sm text-muted-foreground">
                                    Waiting for the host to start…
                                </p>
                            </div>
                        )}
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
                    {scoreQuery.isPending ? (
                        <div className="animate-fade-in-up mb-10 text-5xl font-bold text-primary" style={{ animationDelay: '100ms' }}>
                            <Skeleton className="h-10 w-10" />
                        </div>
                    ) : (
                        <p className="animate-fade-in-up font-display mb-10 text-5xl font-bold text-primary" style={{ animationDelay: '100ms' }}>
                            {scoreQuery.data?.score?.totalScore ?? 0}
                        </p>
                    )}
                    <div className="animate-fade-in-up card-elevated mb-10" style={{ animationDelay: '150ms' }}>
                        <h3 className="mb-4 text-sm font-semibold text-foreground">Leaderboard</h3>
                        <div className="space-y-2.5">
                            {(leaderboardQuery.data?.leaderboard ?? [])
                                .map((p: Leaderboard, idx: number) => (
                                    <div
                                        key={p.userId}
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
                                            {p.rank}
                                        </span>
                                        <Avatar name={p.name ?? 'Unknown'} size="sm" />
                                        <span className="flex-1 text-left text-sm font-medium text-foreground">
                                            {p.name ?? 'Unknown'}
                                        </span>
                                        <span className="font-mono text-sm font-bold text-foreground">
                                            {p.correctCount}
                                        </span>
                                    </div>
                                ))}
                        </div>
                    </div>

                    <div className="animate-fade-in-up flex items-center justify-center gap-3" style={{ animationDelay: '400ms' }}>
                        <Button variant="secondary" onClick={() => navigate('/dashboard')}>
                            Dashboard
                        </Button>
                        <Button onClick={() => navigate(`/quiz/${query.data.quiz.id}/results`)}>
                            View Results
                        </Button>
                    </div>
                </div>
            </AppLayout>
        );
    }

    // Question / Revealed phase
    const timerPercentage = currentQuestion ? (timeRemaining / currentQuestion.duration) * 100 : 0;

    return (
        <AppLayout>
            <div className="mx-auto max-w-2xl">
                {/* Top bar: Status · Progress · Admin Controls */}
                <div className="animate-fade-in-down mb-8 flex items-center gap-3">
                    {/* Status badge */}
                    {status === "connecting" && (
                        <Badge variant="outline">Connecting…</Badge>
                    )}
                    {status === "connected" && (
                        <Badge variant="success">Live</Badge>
                    )}
                    {status === "disconnected" && (
                        <Badge variant="destructive">Disconnected</Badge>
                    )}

                    {/* Progress */}
                    <span className="text-xs font-semibold text-muted-foreground">
                        {currentIndex + 1}/{query.data.quiz.questions.length}
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                            style={{
                                width: `${((currentIndex + 1) / query.data.quiz.questions.length) * 100}%`,
                            }}
                        />
                    </div>

                    {/* Admin: End Quiz */}
                    {isAdmin && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleEndQuiz}
                            className="ml-auto shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            End Quiz
                        </Button>
                    )}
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
                                Multiple Choice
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
                                {currentQuestion.options.map((option: string, idx: number) => (
                                    <div
                                        key={idx}
                                        className="animate-fade-in-up"
                                        style={{ animationDelay: `${idx * 60 + 100}ms` }}
                                    >
                                        <QuestionOption
                                            option={option}
                                            index={idx}
                                            isSelected={selectedOption === idx}
                                            isRevealed={phase === 'revealed'}
                                            isCorrectOption={idx === currentQuestion.correctOptionIndex}
                                            disabled={phase === 'revealed' || selectedOption !== null}
                                            onSelect={handleSelectOption}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Next / Finish */}
                        {phase === 'revealed' && isAdmin && (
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
                        {phase === 'revealed' && !isAdmin && (
                            <div className="animate-fade-in-up flex flex-col items-center gap-2 pt-4">
                                <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted border-t-primary" />
                                <p className="text-xs text-muted-foreground">Waiting for next question…</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
