import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
    return (
        <div
            className={cn(
                'animate-fade-in-up flex flex-col items-center justify-center px-6 py-20 text-center',
                className
            )}
        >
            {icon && (
                <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                    {icon}
                </div>
            )}
            <h3 className="font-display mb-1.5 text-base font-semibold text-foreground">
                {title}
            </h3>
            {description && (
                <p className="mb-6 max-w-xs text-sm text-muted-foreground">{description}</p>
            )}
            {action}
        </div>
    );
}
