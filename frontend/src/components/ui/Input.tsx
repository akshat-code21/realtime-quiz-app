import { cn } from '@/lib/utils';
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

    return (
        <div className="space-y-1.5">
            {label ? (
                <label
                    htmlFor={inputId}
                    className="block text-sm font-medium text-foreground"
                >
                    {label}
                </label>
            ) : null}
            <input
                id={inputId}
                className={cn(
                    'input-field rounded-none',
                    error && 'border-destructive focus:border-destructive focus:shadow-none',
                    className
                )}
                {...props}
            />
            {error ? (
                <p className="text-xs text-destructive">{error}</p>
            ) : null}
        </div>
    );
}
