import { cn } from '@/lib/utils';
import { Check, X } from 'lucide-react';
import type { QuizOption } from '@/types';

interface QuestionOptionProps {
    option: QuizOption;
    index: number;
    isSelected: boolean;
    isRevealed: boolean;
    disabled: boolean;
    onSelect: (optionId: string) => void;
}

const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

export function QuestionOption({
    option,
    index,
    isSelected,
    isRevealed,
    disabled,
    onSelect,
}: QuestionOptionProps) {
    const isCorrect = isRevealed && option.isCorrect;
    const isWrong = isRevealed && isSelected && !option.isCorrect;

    return (
        <button
            onClick={() => onSelect(option.id)}
            disabled={disabled}
            className={cn(
                'group relative flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition-all duration-300 cursor-pointer',
                // Default state
                !isRevealed &&
                !isSelected &&
                'border-border bg-card hover:border-primary/30 hover:bg-primary/[0.03] hover:shadow-md hover:shadow-primary/[0.04] hover:-translate-y-0.5',
                // Selected but not revealed
                isSelected &&
                !isRevealed &&
                'border-primary/40 bg-primary/[0.06] shadow-md shadow-primary/[0.06]',
                // Correct
                isCorrect && 'border-success/40 bg-success/[0.06]',
                // Wrong
                isWrong && 'border-destructive/40 bg-destructive/[0.06]',
                // Revealed & not selected & not correct
                isRevealed && !isSelected && !option.isCorrect && 'border-border/50 bg-muted/30 opacity-50',
                // Disabled
                disabled && !isRevealed && 'cursor-not-allowed opacity-70'
            )}
        >
            {/* Letter badge */}
            <span
                className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-all duration-300',
                    isCorrect
                        ? 'bg-success text-white shadow-sm shadow-success/30'
                        : isWrong
                            ? 'bg-destructive text-white shadow-sm shadow-destructive/30'
                            : isSelected
                                ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/30'
                                : 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'
                )}
            >
                {isCorrect ? (
                    <Check className="h-4 w-4" />
                ) : isWrong ? (
                    <X className="h-4 w-4" />
                ) : (
                    optionLetters[index] ?? index + 1
                )}
            </span>

            {/* Text */}
            <span
                className={cn(
                    'flex-1 text-sm font-medium transition-colors duration-200',
                    isCorrect
                        ? 'text-success'
                        : isWrong
                            ? 'text-destructive'
                            : 'text-foreground'
                )}
            >
                {option.text}
            </span>
        </button>
    );
}
