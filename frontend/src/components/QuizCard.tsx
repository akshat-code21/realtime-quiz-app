import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Quiz } from '@/types';
import { formatDate, pluralize } from '@/lib/utils';
import { Users, Clock, Play, Pencil, BarChart3 } from 'lucide-react';

interface QuizCardProps {
    quiz: Quiz;
}

export function QuizCard({ quiz }: QuizCardProps) {
    const navigate = useNavigate();

    const statusConfig = {
        draft: { label: 'Draft', variant: 'outline' as const },
        live: { label: 'Live', variant: 'success' as const },
        completed: { label: 'Completed', variant: 'default' as const },
    };

    const status = statusConfig[quiz.status];

    function handleAction() {
        if (quiz.status === 'draft') {
            navigate(`/quiz/${quiz.id}/live`);
        } else if (quiz.status === 'live') {
            navigate(`/quiz/${quiz.id}/live`);
        } else {
            navigate(`/quiz/${quiz.id}/results`);
        }
    }

    return (
        <div className="card group transition-all duration-200 hover:border-primary/20 hover:shadow-sm">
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
                            {quiz.participantCount} {pluralize(quiz.participantCount, 'participant')}
                        </span>
                        <span className="font-mono text-xs tracking-wide text-muted-foreground/70">
                            #{quiz.code}
                        </span>
                    </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleAction}
                    >
                        {quiz.status === 'draft' && (
                            <>
                                <Play className="h-3 w-3" /> Start
                            </>
                        )}
                        {quiz.status === 'live' && (
                            <>
                                <Pencil className="h-3 w-3" /> Manage
                            </>
                        )}
                        {quiz.status === 'completed' && (
                            <>
                                <BarChart3 className="h-3 w-3" /> Results
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}
