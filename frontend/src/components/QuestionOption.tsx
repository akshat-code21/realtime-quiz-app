import { cn } from '@/lib/utils';
import { Check, X } from 'lucide-react';

interface QuestionOptionProps {
    option: string;
    index: number;
    isSelected: boolean;
    isRevealed: boolean;
    isCorrectOption: boolean;
    disabled: boolean;
    onSelect: (index: number) => void;
}

const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

export function QuestionOption({
    option,
    index,
    isSelected,
    isRevealed,
    isCorrectOption,
    disabled,
    onSelect,
}: QuestionOptionProps) {
    const isCorrect = isRevealed && isCorrectOption;
    const isWrong = isRevealed && isSelected && !isCorrectOption;

    return (
        <button
            onClick={() => onSelect(index)}
            disabled={disabled}
            className={cn(
                'group relative flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition-all duration-300 cursor-pointer',
                // Default state
                !isRevealed &&
                !isSelected &&
                'border-border bg-card hover:border-primary/30 hover:bg-primary/3 hover:shadow-md hover:shadow-primary/4 hover:-translate-y-0.5',
                // Selected but not revealed
                isSelected &&
                !isRevealed &&
                'border-primary/40 bg-primary/6 shadow-md shadow-primary/6',
                // Correct
                isCorrect && 'border-success/40 bg-success/6',
                // Wrong
                isWrong && 'border-destructive/40 bg-destructive/6',
                // Revealed & not selected & not correct
                isRevealed && !isSelected && !isCorrectOption && 'border-border/50 bg-muted/30 opacity-50',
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
                {option}
            </span>
        </button>
    );
}
