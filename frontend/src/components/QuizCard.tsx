import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import type { Quiz } from '@/types';
import { formatDate, pluralize } from '@/lib/utils';
import { Users, Clock, Play, Pencil, BarChart3, Trash2 } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { HugeiconsIcon } from '@hugeicons/react';
import { LinkCircleIcon } from '@hugeicons/core-free-icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { quizApi } from '@/api/apiClient';
import { useState } from 'react';

interface QuizCardProps {
    quiz: Quiz;
}

export function QuizCard({ quiz }: QuizCardProps) {
    const navigate = useNavigate();
    const { userId } = useAuth();
    const isAdmin = userId === quiz.adminId;
    const [isModalOpen, setIsModalOpen] = useState(false);

    const statusConfig = {
        DRAFT: { label: 'Draft', variant: 'outline' as const },
        ACTIVE: { label: 'Active', variant: 'success' as const },
        COMPLETED: { label: 'Completed', variant: 'default' as const },
    };

    const status = statusConfig[quiz.status];

    function handleAction() {
        if (quiz.status === 'DRAFT') {
            navigate(`/quiz/${quiz.id}/live`);
        } else if (quiz.status === 'ACTIVE') {
            navigate(`/quiz/${quiz.id}/live`);
        } else {
            navigate(`/quiz/${quiz.id}/results`);
        }
    }

    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: quizApi.deleteQuiz,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['quizzes'] });
            setIsModalOpen(false);
        }
    });

    const handleDeleteClick = () => {
        setIsModalOpen(true);
    };

    const handleConfirmDelete = () => {
        deleteMutation.mutate(quiz.id);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    const handleEditClick = () => {
        navigate(`/quiz/${quiz.id}/edit`);
    };



    return (
        <div className="rounded-none! card group transition-all duration-200 hover:border-primary/20 hover:shadow-sm">
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2">
                        <h3 className="truncate text-base font-semibold text-foreground">
                            {quiz.title}
                        </h3>
                        <Badge variant={status.variant}>{status.label}</Badge>
                    </div>
                    <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
                        {quiz.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDate(quiz.createdAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {quiz.participants.length} {pluralize(quiz.participants.length, 'participant')}
                        </span>
                        <span className="font-mono text-xs tracking-wide text-muted-foreground/70">
                            #{quiz.joinCode}
                        </span>
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleAction}
                        disabled={quiz.status === 'DRAFT' && !isAdmin}
                    >
                        {quiz.status === 'DRAFT' && isAdmin && (
                            <>
                                <Play className="h-3 w-3" /> Start
                            </>
                        )}
                        {quiz.status === 'ACTIVE' && isAdmin && (
                            <>
                                <Pencil className="h-3 w-3" /> Manage
                            </>
                        )}
                        {quiz.status === 'COMPLETED' && (
                            <>
                                <BarChart3 className="h-3 w-3" /> Results
                            </>
                        )}
                        {quiz.status === 'ACTIVE' && !isAdmin && (
                            <>
                                <span className='flex items-center gap-2'>
                                    <HugeiconsIcon
                                        icon={LinkCircleIcon}
                                        size={16}
                                        color="currentColor"
                                        strokeWidth={1.5}
                                    /> Join
                                </span>
                            </>
                        )}
                        {quiz.status === 'DRAFT' && !isAdmin && (
                            <>
                                <span className='flex items-center gap-2'>
                                    <HugeiconsIcon
                                        icon={LinkCircleIcon}
                                        size={16}
                                        color="currentColor"
                                        strokeWidth={1.5}
                                    /> Join
                                </span>
                            </>
                        )}
                    </Button>
                    {isAdmin && quiz.status === 'DRAFT' && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleEditClick}
                            className="text-muted-foreground hover:text-primary hover:bg-primary/10"
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </Button>
                    )}
                    {isAdmin &&  (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDeleteClick}
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    )}
                </div>
            </div>

            <ConfirmModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onConfirm={handleConfirmDelete}
                title="Delete Quiz"
                description={`Are you sure you want to delete "${quiz.title}"? This action cannot be undone and will remove all questions, answers, and participant data.`}
                confirmText="Delete"
                cancelText="Cancel"
                variant="destructive"
                isLoading={deleteMutation.isPending}
            />
        </div>
    );
}