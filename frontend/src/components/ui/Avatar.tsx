import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils';

interface AvatarProps {
    name: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
};

function getAvatarColor(name: string): string {
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const hue = hash % 360;
    return `hsl(${hue}, 55%, 55%)`;
}

export function Avatar({ name, size = 'md', className }: AvatarProps) {
    return (
        <div
            className={cn(
                'flex shrink-0 items-center justify-center rounded-xl font-bold text-white transition-transform duration-200',
                sizeClasses[size],
                className
            )}
            style={{ backgroundColor: getAvatarColor(name) }}
            aria-label={name}
        >
            {getInitials(name)}
        </div>
    );
}
