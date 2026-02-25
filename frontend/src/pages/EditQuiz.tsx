import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { cn } from '@/lib/utils';
import { Plus, Trash2, ArrowLeft, GripVertical, Save, Loader2 } from 'lucide-react';
import type { QuizOption, QuestionType } from '@/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { questionApi, quizApi } from '@/api/apiClient';
import type { QuestionData, UpdateQuestionData } from '@/api/types';

interface LocalQuestion {
    id: string;
    type: QuestionType;
    title: string;
    timeLimit: number;
    options: QuizOption[];
    order: number;
    isNew?: boolean;
    isModified?: boolean;
}

export default function EditQuiz() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [title, setTitle] = useState('');
    const [titleError, setTitleError] = useState('');
    const [questions, setQuestions] = useState<LocalQuestion[]>([]);
    const [hasChanges, setHasChanges] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [questionToDelete, setQuestionToDelete] = useState<{ index: number; id: string; isNew: boolean } | null>(null);

    const quizQuery = useQuery({
        queryKey: ['quiz', id],
        queryFn: () => quizApi.getQuizDetails(id!),
        enabled: !!id,
    });

    useEffect(() => {
        if (quizQuery.data?.quiz) {
            const quiz = quizQuery.data.quiz;
            setTitle(quiz.title);
            setQuestions(
                quiz.questions.map((q: any) => ({
                    id: q.id,
                    type: 'mcq' as QuestionType,
                    title: q.title,
                    timeLimit: q.duration ?? 20,
                    order: q.order,
                    options: q.options.map((opt: string, idx: number) => ({
                        id: `opt-${q.id}-${idx}`,
                        text: opt,
                        isCorrect: idx === q.correctOptionIndex,
                    })),
                    isNew: false,
                    isModified: false,
                }))
            );
        }
    }, [quizQuery.data]);

    const updateQuizMutation = useMutation({
        mutationFn: ({ quizId, data }: { quizId: string; data: { title?: string } }) =>
            quizApi.updateQuizDetails(quizId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quiz', id] });
            queryClient.invalidateQueries({ queryKey: ['quizzes'] });
        },
    });

    const addQuestionMutation = useMutation({
        mutationFn: ({ quizId, questionData }: { quizId: string; questionData: QuestionData }) =>
            questionApi.addQuestion(quizId, questionData),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quiz', id] });
        },
    });

    const updateQuestionMutation = useMutation({
        mutationFn: ({
            quizId,
            questionId,
            data,
        }: {
            quizId: string;
            questionId: string;
            data: UpdateQuestionData;
        }) => questionApi.updateQuestion(quizId, questionId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quiz', id] });
        },
    });

    const deleteQuestionMutation = useMutation({
        mutationFn: ({ quizId, questionId }: { quizId: string; questionId: string }) =>
            quizApi.deleteQuestion(quizId, questionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quiz', id] });
        },
    });

    function addQuestion(type: QuestionType) {
        // Calculate the next order value (max existing order + 1)
        const maxOrder = questions.reduce((max, q) => Math.max(max, q.order), -1);
        const newOrder = maxOrder + 1;

        const newQuestion: LocalQuestion = {
            id: `new-${Date.now()}`,
            type,
            title: '',
            timeLimit: 20,
            order: newOrder,
            options: [
                { id: `opt-${Date.now()}-1`, text: '', isCorrect: true },
                { id: `opt-${Date.now()}-2`, text: '', isCorrect: false },
            ],
            isNew: true,
            isModified: false,
        };
        setQuestions((prev) => [...prev, newQuestion]);
        setHasChanges(true);
    }

    function updateQuestion(index: number, updates: Partial<LocalQuestion>) {
        setQuestions((prev) =>
            prev.map((q, i) =>
                i === index ? { ...q, ...updates, isModified: !q.isNew ? true : q.isModified } : q
            )
        );
        setHasChanges(true);
    }

    function handleDeleteQuestionClick(index: number) {
        const question = questions[index];
        if (question.isNew) {
            setQuestions((prev) => prev.filter((_, i) => i !== index));
            setHasChanges(true);
        } else {
            setQuestionToDelete({ index, id: question.id, isNew: false });
            setDeleteModalOpen(true);
        }
    }

    function confirmDeleteQuestion() {
        if (!questionToDelete || !id) return;

        if (questionToDelete.isNew) {
            setQuestions((prev) => prev.filter((_, i) => i !== questionToDelete.index));
        } else {
            deleteQuestionMutation.mutate(
                { quizId: id, questionId: questionToDelete.id },
                {
                    onSuccess: () => {
                        setQuestions((prev) => prev.filter((_, i) => i !== questionToDelete.index));
                        setDeleteModalOpen(false);
                        setQuestionToDelete(null);
                    },
                }
            );
        }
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
                return { ...q, options: [...q.options, newOption], isModified: !q.isNew ? true : q.isModified };
            })
        );
        setHasChanges(true);
    }

    function updateOption(questionIndex: number, optionIndex: number, updates: Partial<QuizOption>) {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== questionIndex) return q;
                const options = q.options.map((o, j) => (j === optionIndex ? { ...o, ...updates } : o));
                return { ...q, options, isModified: !q.isNew ? true : q.isModified };
            })
        );
        setHasChanges(true);
    }

    function removeOption(questionIndex: number, optionIndex: number) {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== questionIndex) return q;
                return {
                    ...q,
                    options: q.options.filter((_, j) => j !== optionIndex),
                    isModified: !q.isNew ? true : q.isModified,
                };
            })
        );
        setHasChanges(true);
    }

    function setCorrectOption(questionIndex: number, optionIndex: number) {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== questionIndex) return q;
                const options = q.options.map((o, j) => ({
                    ...o,
                    isCorrect: j === optionIndex,
                }));
                return { ...q, options, isModified: !q.isNew ? true : q.isModified };
            })
        );
        setHasChanges(true);
    }

    async function handleSave() {
        if (!id) return;

        if (!title.trim()) {
            setTitleError('Quiz title is required');
            return;
        }
        setTitleError('');

        try {
            if (title !== quizQuery.data?.quiz.title) {
                await updateQuizMutation.mutateAsync({ quizId: id, data: { title } });
            }

            const promises: Promise<any>[] = [];

            questions.forEach((question) => {
                const correctOptionIndex = question.options.findIndex((o) => o.isCorrect);

                if (question.isNew) {
                    promises.push(
                        addQuestionMutation.mutateAsync({
                            quizId: id,
                            questionData: {
                                title: question.title,
                                options: question.options.map((o) => o.text),
                                correctOptionIndex: correctOptionIndex >= 0 ? correctOptionIndex : 0,
                                order: question.order,
                                duration: question.timeLimit,
                            },
                        })
                    );
                } else if (question.isModified) {
                    promises.push(
                        updateQuestionMutation.mutateAsync({
                            quizId: id,
                            questionId: question.id,
                            data: {
                                title: question.title,
                                options: question.options.map((o) => o.text),
                                correctOptionIndex: correctOptionIndex >= 0 ? correctOptionIndex : 0,
                                duration: question.timeLimit,
                                order: question.order,
                            },
                        })
                    );
                }
            });

            await Promise.all(promises);
            setHasChanges(false);

            setQuestions((prev) =>
                prev.map((q) => ({ ...q, isNew: false, isModified: false }))
            );
        } catch (error) {
            console.error('Failed to save changes:', error);
        }
    }

    const isSaving =
        updateQuizMutation.isPending ||
        addQuestionMutation.isPending ||
        updateQuestionMutation.isPending;

    const questionTypes: { type: QuestionType; label: string }[] = [
        { type: 'mcq', label: 'Multiple Choice' },
    ];

    if (quizQuery.isPending) {
        return (
            <AppLayout>
                <div className="flex items-center justify-center pt-20">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
            </AppLayout>
        );
    }

    if (quizQuery.isError) {
        return (
            <AppLayout>
                <div className="flex flex-col items-center justify-center pt-20 text-center">
                    <h2 className="font-display text-xl font-bold text-foreground">Quiz not found</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        This quiz doesn't exist or you don't have access to edit it.
                    </p>
                    <Button variant="secondary" className="mt-6" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft className="h-4 w-4" />
                        Back to Dashboard
                    </Button>
                </div>
            </AppLayout>
        );
    }

    const quiz = quizQuery.data?.quiz;

    return (
        <AppLayout>
            <div className="mx-auto max-w-3xl space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-foreground">Edit Quiz</h1>
                            <p className="text-sm text-muted-foreground">
                                Modify your quiz settings and questions
                            </p>
                        </div>
                    </div>
                    {hasChanges && (
                        <Badge variant="outline" className="animate-fade-in">
                            Unsaved changes
                        </Badge>
                    )}
                </div>

                {/* Quiz Details */}
                <div className="card space-y-4 rounded-none!">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-foreground">Quiz Details</h2>
                        <span className="font-mono text-xs text-muted-foreground">#{quiz?.joinCode}</span>
                    </div>
                    <Input
                        label="Title"
                        placeholder="e.g. JavaScript Fundamentals"
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            setTitleError('');
                            setHasChanges(true);
                        }}
                        error={titleError}
                        maxLength={80}
                    />
                    <div className="flex items-center gap-2">
                        <Badge variant={quiz?.status === 'ACTIVE' ? 'success' : quiz?.status === 'COMPLETED' ? 'default' : 'outline'}>
                            {quiz?.status}
                        </Badge>
                        {quiz?.status !== 'DRAFT' && (
                            <span className="text-xs text-muted-foreground">
                                Questions cannot be modified for active or completed quizzes
                            </span>
                        )}
                    </div>
                </div>

                {/* Questions */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-foreground">
                            Questions ({questions.length})
                        </h2>
                    </div>

                    {questions.length === 0 && (
                        <div className="card rounded-none! flex flex-col items-center justify-center py-12 text-center">
                            <p className="text-sm text-muted-foreground">No questions yet</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Add your first question below
                            </p>
                        </div>
                    )}

                    {questions.map((question, qIdx) => (
                        <div
                            key={question.id}
                            className={cn(
                                'rounded-none! card space-y-4',
                                question.isNew && 'border-primary/30 bg-primary/5',
                                question.isModified && !question.isNew && 'border-warning/30 bg-warning/5'
                            )}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <GripVertical className="h-4 w-4" />
                                    <span className="text-xs font-medium">Q{qIdx + 1}</span>
                                    <Badge variant="outline">
                                        {question.type === 'mcq'
                                            ? 'MCQ'
                                            : question.type === 'poll'
                                                ? 'Poll'
                                                : 'Word Cloud'}
                                    </Badge>
                                    {question.isNew && (
                                        <Badge variant="success" className="text-[10px]">
                                            New
                                        </Badge>
                                    )}
                                    {question.isModified && !question.isNew && (
                                        <Badge variant="outline" className="text-[10px] border-warning text-warning">
                                            Modified
                                        </Badge>
                                    )}
                                </div>
                                <button
                                    onClick={() => handleDeleteQuestionClick(qIdx)}
                                    disabled={quiz?.status !== 'DRAFT'}
                                    className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            <Input
                                placeholder="Enter question text..."
                                value={question.title}
                                onChange={(e) => updateQuestion(qIdx, { title: e.target.value })}
                                disabled={quiz?.status !== 'DRAFT' && !question.isNew}
                            />

                            <div className="flex items-center gap-3">
                                <label className="text-xs text-muted-foreground">Time limit</label>
                                <div className="flex items-center gap-1">
                                    {[10, 15, 20, 30].map((sec) => (
                                        <button
                                            key={sec}
                                            onClick={() => updateQuestion(qIdx, { timeLimit: sec })}
                                            disabled={quiz?.status !== 'DRAFT' && !question.isNew}
                                            className={cn(
                                                'rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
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
                                                    disabled={quiz?.status !== 'DRAFT' && !question.isNew}
                                                    className={cn(
                                                        'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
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
                                                    updateOption(qIdx, oIdx, { text: e.target.value })
                                                }
                                                placeholder={`Option ${oIdx + 1}`}
                                                disabled={quiz?.status !== 'DRAFT' && !question.isNew}
                                                className="rounded-none! input-field flex-1 disabled:opacity-50"
                                            />
                                            {question.options.length > 2 && (
                                                <button
                                                    onClick={() => removeOption(qIdx, oIdx)}
                                                    disabled={quiz?.status !== 'DRAFT' && !question.isNew}
                                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-destructive cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <Trash2 className="h-3 w-3" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {question.options.length < 6 && (quiz?.status === 'DRAFT' || question.isNew) && (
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

                    {/* Add question buttons - only for DRAFT status */}
                    {quiz?.status === 'DRAFT' && (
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
                    )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between border-t border-border pt-6">
                    <div>
                        <Button variant="secondary" onClick={() => navigate(-1)} className='flex items-center gap-2'>
                            <ArrowLeft className="h-4 w-4" />Back to Dashboard
                        </Button>
                    </div>
                    <div className='flex items-center gap-3'>
                        <Button variant="ghost" onClick={() => navigate('/dashboard')}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} isLoading={isSaving} disabled={!hasChanges}>
                            <Save className="h-4 w-4" />
                            Save Changes
                        </Button>
                    </div>
                </div>
            </div>

            {/* Delete Question Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteModalOpen}
                onClose={() => {
                    setDeleteModalOpen(false);
                    setQuestionToDelete(null);
                }}
                onConfirm={confirmDeleteQuestion}
                title="Delete Question"
                description="Are you sure you want to delete this question? This action cannot be undone and will remove all associated answers."
                confirmText="Delete"
                cancelText="Cancel"
                variant="destructive"
                isLoading={deleteQuestionMutation.isPending}
            />
        </AppLayout>
    );
}
