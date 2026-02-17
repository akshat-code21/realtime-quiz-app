import { cn } from '@/lib/utils';
import { Check, X } from 'lucide-react';
import type { QuizOption } from '@/types';

interface QuestionOptionProps {
    option: QuizOption;
    index: number;
    isSelected: boolean;
    isRevealed: boolean;
    disabled: boolean;
    onSelect: (id: string) => void;
}

const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

export function QuestionOption({
    option,
    index,
    isSelected,
    isRevealed,
    disabled,
    onSelect,
}: QuestionOptionProps) {
    const isCorrect = option.isCorrect;
    const showCorrect = isRevealed && isCorrect;
    const showIncorrect = isRevealed && isSelected && !isCorrect;

    return (
        <button
            onClick={() => onSelect(option.id)}
            disabled={disabled}
            className={cn(
                'group relative flex items-center gap-3 rounded-2xl border p-4 text-left transition-all duration-200',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                !isRevealed && !isSelected && 'border-border bg-card hover:border-primary/30 hover:bg-accent cursor-pointer',
                !isRevealed && isSelected && 'border-primary bg-primary/5',
                showCorrect && 'border-success bg-success/5',
                showIncorrect && 'border-destructive bg-destructive/5',
                isRevealed && !isSelected && !isCorrect && 'border-border bg-card opacity-50',
                disabled && !isRevealed && 'cursor-not-allowed opacity-60'
            )}
        >
            <span
                className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors duration-200',
                    !isRevealed && !isSelected && 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary',
                    !isRevealed && isSelected && 'bg-primary text-primary-foreground',
                    showCorrect && 'bg-success text-white',
                    showIncorrect && 'bg-destructive text-white',
                    isRevealed && !isSelected && !isCorrect && 'bg-muted text-muted-foreground'
                )}
            >
                {isRevealed ? (
                    showCorrect ? (
                        <Check className="h-3.5 w-3.5" />
                    ) : showIncorrect ? (
                        <X className="h-3.5 w-3.5" />
                    ) : (
                        optionLabels[index]
                    )
                ) : (
                    optionLabels[index]
                )}
            </span>
            <span className="text-sm font-medium text-foreground">{option.text}</span>
        </button>
    );
}
