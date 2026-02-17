import { cn } from '@/lib/utils';

interface SkeletonProps {
    className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
    return <div className={cn('skeleton', className)} />;
}

export function QuizCardSkeleton() {
    return (
        <div className="rounded-2xl border border-border/50 bg-card p-6">
            <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-3">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                    <div className="flex items-center gap-3 pt-1">
                        <Skeleton className="h-5 w-16 rounded-lg" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                </div>
                <Skeleton className="h-10 w-24 rounded-xl" />
            </div>
        </div>
    );
}

export function QuestionSkeleton() {
    return (
        <div className="mx-auto max-w-2xl space-y-8">
            <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-1.5 flex-1 rounded-full" />
            </div>
            <div className="flex justify-center">
                <Skeleton className="h-20 w-20 rounded-full" />
            </div>
            <div className="space-y-3 text-center">
                <Skeleton className="mx-auto h-6 w-24 rounded-lg" />
                <Skeleton className="mx-auto h-7 w-3/4" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-16 rounded-2xl" />
                ))}
            </div>
        </div>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="space-y-10">
            <div className="flex items-end justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-72" />
                </div>
                <Skeleton className="h-10 w-28 rounded-xl" />
            </div>
            <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 rounded-2xl" />
                ))}
            </div>
            <Skeleton className="h-12 rounded-2xl" />
            <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                    <QuizCardSkeleton key={i} />
                ))}
            </div>
        </div>
    );
}
