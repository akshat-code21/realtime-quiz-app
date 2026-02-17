import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

interface AvatarProps {
    name: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export function Avatar({ name, size = 'md', className }: AvatarProps) {
    const sizes = {
        sm: 'h-7 w-7 text-[10px]',
        md: 'h-9 w-9 text-xs',
        lg: 'h-12 w-12 text-sm',
    };

    const colors = [
        'bg-orange-500/15 text-orange-400',
        'bg-blue-500/15 text-blue-400',
        'bg-green-500/15 text-green-400',
        'bg-purple-500/15 text-purple-400',
        'bg-pink-500/15 text-pink-400',
        'bg-yellow-500/15 text-yellow-400',
        'bg-cyan-500/15 text-cyan-400',
        'bg-red-500/15 text-red-400',
    ];

    const colorIndex = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;

    return (
        <div
            className={cn(
                'inline-flex shrink-0 items-center justify-center rounded-xl font-semibold',
                sizes[size],
                colors[colorIndex],
                className
            )}
        >
            {getInitials(name)}
        </div>
    );
}
