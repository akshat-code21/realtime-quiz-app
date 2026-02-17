import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
    children: ReactNode;
}

export function Button({
    variant = 'primary',
    size = 'md',
    isLoading,
    children,
    className,
    disabled,
    ...props
}: ButtonProps) {
    return (
        <button
            className={cn(
                'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0',
                {
                    // Variants
                    'btn-primary': variant === 'primary',
                    'btn-secondary': variant === 'secondary',
                    'btn-ghost': variant === 'ghost',
                    'bg-destructive text-white border-none rounded-xl hover:bg-destructive/90 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-destructive focus-visible:outline-offset-2 active:translate-y-0':
                        variant === 'destructive',
                    // Sizes
                    'px-4 py-2 text-xs rounded-lg': size === 'sm',
                    'px-5 py-2.5 text-sm rounded-xl': size === 'md',
                    'px-7 py-3 text-base rounded-xl': size === 'lg',
                },
                className
            )}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? (
                <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="opacity-70">Processing...</span>
                </>
            ) : (
                children
            )}
        </button>
    );
}
