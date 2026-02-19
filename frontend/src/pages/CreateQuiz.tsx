import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { generateQuizCode } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Plus, Trash2, ArrowLeft, GripVertical } from 'lucide-react';
import type { Question, QuizOption, QuestionType } from '@/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { questionApi, quizApi } from '@/api/apiClient';
import type { QuestionData } from '@/api/types';

export function CreateQuiz() {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [questions, setQuestions] = useState<Question[]>([]);
    const [titleError, setTitleError] = useState('');
    const queryClient = useQueryClient()

    const quizMutation = useMutation({
        mutationFn: quizApi.createQuiz,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quizzes'] })
            navigate('/dashboard')
        }
    })



    const questionMutation = useMutation({
        mutationFn: ({ quizId, questionData }: { quizId: string; questionData: QuestionData }) =>
            questionApi.addQuestion(quizId, questionData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quizzes'] })
        }
    })

    function addQuestion(type: QuestionType) {
        const newQuestion: Question = {
            id: `new-${Date.now()}`,
            type,
            title: '',
            timeLimit: 20,
            options:
                [
                    { id: `opt-${Date.now()}-1`, text: '', isCorrect: false },
                    { id: `opt-${Date.now()}-2`, text: '', isCorrect: false },
                ],
        };
        setQuestions((prev) => [...prev, newQuestion]);
    }

    function updateQuestion(index: number, updates: Partial<Question>) {
        setQuestions((prev) =>
            prev.map((q, i) => (i === index ? { ...q, ...updates } : q))
        );
    }

    function removeQuestion(index: number) {
        setQuestions((prev) => prev.filter((_, i) => i !== index));
    }

    function addOption(questionIndex: number) {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== questionIndex) return q;
                const newOption: QuizOption = {
                    id: `opt-${Date.now()}`,
                    text: '',
                    isCorrect: false,
                };
                return { ...q, options: [...q.options, newOption] };
            })
        );
    }

    function updateOption(
        questionIndex: number,
        optionIndex: number,
        updates: Partial<QuizOption>
    ) {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== questionIndex) return q;
                const options = q.options.map((o, j) =>
                    j === optionIndex ? { ...o, ...updates } : o
                );
                return { ...q, options };
            })
        );
    }

    function removeOption(questionIndex: number, optionIndex: number) {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== questionIndex) return q;
                return { ...q, options: q.options.filter((_, j) => j !== optionIndex) };
            })
        );
    }

    function setCorrectOption(questionIndex: number, optionIndex: number) {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== questionIndex) return q;
                const options = q.options.map((o, j) => ({
                    ...o,
                    isCorrect: j === optionIndex,
                }));
                return { ...q, options };
            })
        );
    }

    async function handleCreate() {
        if (!title.trim()) {
            setTitleError('Quiz title is required');
            return;
        }
        setTitleError('');


        const code = generateQuizCode();
        const quizResponse = await quizMutation.mutateAsync({
            title,
            joinCode: code,
            quizDuration: 60
        })
        await Promise.all(
            questions.map((question, index) =>
                questionMutation.mutateAsync({
                    quizId: quizResponse.quizId,
                    questionData: {
                        title: question.title,
                        options: question.options.map((option) => option.text),
                        correctOptionIndex: question.options.findIndex((option) => option.isCorrect),
                        order: index,
                        duration: question.timeLimit,
                    },
                })
            )
        );
        navigate('/dashboard');
    }

    const questionTypes: { type: QuestionType; label: string }[] = [
        { type: 'mcq', label: 'Multiple Choice' },
    ];

    if (quizMutation.isError) {
        console.log(quizMutation.error);
    }

    return (
        <AppLayout>
            <div className="mx-auto max-w-3xl space-y-8">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-foreground">
                            Create Quiz
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Build an interactive quiz session
                        </p>
                    </div>
                </div>

                {/* Quiz Details */}
                <div className="card space-y-4 rounded-none!">
                    <h2 className="text-sm font-semibold text-foreground">Quiz Details</h2>
                    <Input
                        label="Title"
                        placeholder="e.g. JavaScript Fundamentals"
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            setTitleError('');
                        }}
                        error={titleError}
                        maxLength={80}
                    />
                </div>

                {/* Questions */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-foreground">
                            Questions ({questions.length})
                        </h2>
                    </div>

                    {questions.map((question, qIdx) => (
                        <div
                            key={question.id}
                            className="rounded-none! card space-y-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <GripVertical className="h-4 w-4" />
                                    <span className="text-xs font-medium">Q{qIdx + 1}</span>
                                    <Badge variant="outline">{question.type === 'mcq' ? 'MCQ' : question.type === 'poll' ? 'Poll' : 'Word Cloud'}</Badge>
                                </div>
                                <button
                                    onClick={() => removeQuestion(qIdx)}
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            <Input
                                placeholder="Enter question text..."
                                value={question.title}
                                onChange={(e) =>
                                    updateQuestion(qIdx, { title: e.target.value })
                                }
                            />

                            <div className="flex items-center gap-3">
                                <label className="text-xs text-muted-foreground">
                                    Time limit
                                </label>
                                <div className="flex items-center gap-1">
                                    {[10, 15, 20, 30].map((sec) => (
                                        <button
                                            key={sec}
                                            onClick={() =>
                                                updateQuestion(qIdx, { timeLimit: sec })
                                            }
                                            className={cn(
                                                'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                                                question.timeLimit === sec
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted text-muted-foreground hover:text-foreground'
                                            )}
                                        >
                                            {sec}s
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {question.type !== 'word-cloud' && (
                                <div className="space-y-2">
                                    {question.options.map((option, oIdx) => (
                                        <div key={option.id} className="flex items-center gap-2">
                                            {question.type === 'mcq' && (
                                                <button
                                                    onClick={() => setCorrectOption(qIdx, oIdx)}
                                                    className={cn(
                                                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs transition-colors cursor-pointer',
                                                        option.isCorrect
                                                            ? 'border-success bg-success text-white'
                                                            : 'border-border text-muted-foreground hover:border-success/50'
                                                    )}
                                                >
                                                    ✓
                                                </button>
                                            )}
                                            <input
                                                value={option.text}
                                                onChange={(e) =>
                                                    updateOption(qIdx, oIdx, {
                                                        text: e.target.value,
                                                    })
                                                }
                                                placeholder={`Option ${oIdx + 1}`}
                                                className="rounded-none! input-field flex-1"
                                            />
                                            {question.options.length > 2 && (
                                                <button
                                                    onClick={() => removeOption(qIdx, oIdx)}
                                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-destructive cursor-pointer"
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {question.options.length < 6 && (
                                        <button
                                            onClick={() => addOption(qIdx)}
                                            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                                        >
                                            <Plus className="h-3 w-3" />
                                            Add option
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Add question buttons */}
                    <div className="flex flex-wrap gap-2">
                        {questionTypes.map((qt) => (
                            <Button
                                key={qt.type}
                                variant="secondary"
                                size="sm"
                                onClick={() => addQuestion(qt.type)}
                            >
                                <Plus className="h-3 w-3" />
                                {qt.label}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 border-t border-border pt-6">
                    <Button variant="ghost" onClick={() => navigate('/dashboard')}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleCreate}
                        isLoading={quizMutation.isPending || questionMutation.isPending}
                        disabled={!title.trim()}
                    >
                        Create Quiz
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
