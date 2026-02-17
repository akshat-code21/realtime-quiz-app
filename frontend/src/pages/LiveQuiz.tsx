import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { QuestionOption } from '@/components/QuestionOption';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { QuestionSkeleton } from '@/components/ui/Skeleton';
import { useCountdown } from '@/hooks/useCountdown';
import { mockQuizzes, mockParticipants } from '@/data/mock';
import { cn } from '@/lib/utils';
import { Clock, Users, ChevronRight, Trophy, ArrowLeft } from 'lucide-react';
import type { Quiz } from '@/types';

type LivePhase = 'lobby' | 'question' | 'revealed' | 'finished';

export function LiveQuiz() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [phase, setPhase] = useState<LivePhase>('lobby');
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [score, setScore] = useState(0);

    const currentQuestion = quiz?.questions[currentIndex];
    const isLastQuestion = quiz ? currentIndex >= quiz.questions.length - 1 : false;

    const { timeRemaining, start: startTimer, reset: resetTimer } = useCountdown(
        currentQuestion?.timeLimit ?? 20
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            const found = mockQuizzes.find((q) => q.id === id);
            setQuiz(found ?? null);
            setIsLoading(false);
        }, 600);
        return () => clearTimeout(timer);
    }, [id]);

    useEffect(() => {
        if (timeRemaining === 0 && phase === 'question') {
            setPhase('revealed');
        }
    }, [timeRemaining, phase]);

    const startQuiz = useCallback(() => {
        setPhase('question');
        setSelectedOption(null);
        resetTimer(quiz?.questions[0]?.timeLimit);
        startTimer();
    }, [quiz, resetTimer, startTimer]);

    function handleSelectOption(optionId: string) {
        if (phase !== 'question' || selectedOption) return;
        setSelectedOption(optionId);

        if (currentQuestion?.type === 'mcq') {
            const selected = currentQuestion.options.find(o => o.id === optionId);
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

        const nextQuestion = quiz?.questions[nextIndex];
        resetTimer(nextQuestion?.timeLimit);
        startTimer();
    }

    if (isLoading) {
        return (
            <AppLayout>
                <QuestionSkeleton />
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

    if (phase === 'lobby') {
        return (
            <AppLayout>
                <div className="mx-auto max-w-lg pt-8 text-center">
                    <Badge variant="success" className="mb-4">
                        Ready to start
                    </Badge>
                    <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground">
                        {quiz.title}
                    </h1>
                    <p className="mb-2 text-sm text-muted-foreground">{quiz.description}</p>
                    <p className="mb-8 font-mono text-xs tracking-widest text-muted-foreground/60">
                        Code: {quiz.code}
                    </p>

                    <div className="card mb-8">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                <Users className="h-3 w-3" />
                                Participants ({mockParticipants.length})
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {mockParticipants.map((p) => (
                                <div
                                    key={p.id}
                                    className="flex items-center gap-2 rounded-xl bg-muted px-3 py-1.5"
                                >
                                    <Avatar name={p.name} size="sm" />
                                    <span className="text-xs font-medium text-foreground">
                                        {p.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-3">
                        <Button size="lg" onClick={startQuiz} className="px-12">
                            Start Quiz
                        </Button>
                        <span className="text-xs text-muted-foreground">
                            {quiz.questions.length} questions · ~
                            {Math.ceil(
                                quiz.questions.reduce((s, q) => s + q.timeLimit, 0) / 60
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
                <div className="mx-auto max-w-lg pt-12 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Trophy className="h-8 w-8" />
                    </div>
                    <h1 className="mb-2 text-2xl font-bold tracking-tight text-foreground">
                        Quiz Complete!
                    </h1>
                    <p className="mb-1 text-sm text-muted-foreground">
                        You scored
                    </p>
                    <p className="mb-8 text-4xl font-bold text-primary">{score}</p>

                    <div className="card mb-8">
                        <h3 className="mb-3 text-sm font-semibold text-foreground">Leaderboard</h3>
                        <div className="space-y-2">
                            {mockParticipants
                                .sort((a, b) => b.score - a.score)
                                .slice(0, 5)
                                .map((p, idx) => (
                                    <div
                                        key={p.id}
                                        className="flex items-center gap-3 rounded-xl bg-muted/50 px-3 py-2"
                                    >
                                        <span
                                            className={cn(
                                                'flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold',
                                                idx === 0
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted text-muted-foreground'
                                            )}
                                        >
                                            {idx + 1}
                                        </span>
                                        <Avatar name={p.name} size="sm" />
                                        <span className="flex-1 text-left text-sm font-medium text-foreground">
                                            {p.name}
                                        </span>
                                        <span className="text-sm font-semibold text-foreground">
                                            {p.score}
                                        </span>
                                    </div>
                                ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-center gap-3">
                        <Button variant="secondary" onClick={() => navigate('/dashboard')}>
                            Dashboard
                        </Button>
                        <Button onClick={() => navigate(`/quiz/${quiz.id}/results`)}>
                            View Results
                        </Button>
                    </div>
                </div>
            </AppLayout>
        );
    }

    // Question / Revealed phase
    return (
        <AppLayout>
            <div className="mx-auto max-w-2xl">
                {/* Progress bar */}
                <div className="mb-6 flex items-center gap-3">
                    <span className="text-xs font-medium text-muted-foreground">
                        {currentIndex + 1}/{quiz.questions.length}
                    </span>
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                            className="h-full rounded-full bg-primary transition-all duration-300"
                            style={{
                                width: `${((currentIndex + 1) / quiz.questions.length) * 100}%`,
                            }}
                        />
                    </div>
                </div>

                {/* Timer */}
                <div className="mb-8 flex items-center justify-center">
                    <div
                        className={cn(
                            'flex items-center gap-2 rounded-xl px-4 py-2',
                            timeRemaining <= 5 && phase === 'question'
                                ? 'bg-destructive/10 text-destructive'
                                : 'bg-muted text-muted-foreground'
                        )}
                    >
                        <Clock className="h-4 w-4" />
                        <span className="text-lg font-bold tabular-nums">
                            {timeRemaining}s
                        </span>
                    </div>
                </div>

                {/* Question */}
                {currentQuestion && (
                    <div className="space-y-6">
                        <div className="text-center">
                            <Badge variant="outline" className="mb-3">
                                {currentQuestion.type === 'mcq'
                                    ? 'Multiple Choice'
                                    : currentQuestion.type === 'poll'
                                        ? 'Poll'
                                        : 'Word Cloud'}
                            </Badge>
                            <h2 className="text-xl font-bold text-foreground">
                                {currentQuestion.title}
                            </h2>
                        </div>

                        {currentQuestion.type === 'word-cloud' ? (
                            <div className="mx-auto max-w-md">
                                <div className="card text-center">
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
                                        <p className="mt-2 text-xs text-muted-foreground">
                                            Press Enter to submit
                                        </p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {currentQuestion.options.map((option, idx) => (
                                    <QuestionOption
                                        key={option.id}
                                        option={option}
                                        index={idx}
                                        isSelected={selectedOption === option.id}
                                        isRevealed={phase === 'revealed'}
                                        disabled={phase === 'revealed' || !!selectedOption}
                                        onSelect={handleSelectOption}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Next / Finish */}
                        {phase === 'revealed' && (
                            <div className="flex justify-center pt-2">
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
