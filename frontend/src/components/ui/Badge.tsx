import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface BadgeProps {
    children: ReactNode;
    variant?: 'default' | 'success' | 'warning' | 'destructive' | 'outline' | 'primary';
    className?: string;
}

const variantStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
    default: 'bg-muted text-foreground border-border',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning border-warning/20',
    destructive: 'bg-destructive/10 text-destructive border-destructive/20',
    primary: 'bg-primary/10 text-primary border-primary/20',
    outline: 'bg-transparent text-muted-foreground border-border',
};

export function Badge({ children, variant = 'default', className }: BadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold',
                variantStyles[variant],
                className
            )}
        >
            {children}
        </span>
    );
}
