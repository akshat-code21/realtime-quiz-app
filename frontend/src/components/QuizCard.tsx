import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Quiz } from '@/types';
import { formatDate, pluralize } from '@/lib/utils';
import { Users, Clock, Play, Pencil, BarChart3 } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
import { HugeiconsIcon } from '@hugeicons/react';
import { LinkCircleIcon } from '@hugeicons/core-free-icons';

interface QuizCardProps {
    quiz: Quiz;
}

export function QuizCard({ quiz }: QuizCardProps) {
    const navigate = useNavigate();
    const { userId } = useAuth();
    const isAdmin = userId === quiz.adminId;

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
                <div className="flex shrink-0 flex-col items-end gap-2">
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
                </div>
            </div>
        </div>
    );
}
