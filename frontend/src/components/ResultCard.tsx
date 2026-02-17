import { cn } from '@/lib/utils';
import type { QuestionResult } from '@/types';
import { Check, MessageSquare, Cloud } from 'lucide-react';

interface ResultCardProps {
    result: QuestionResult;
    index: number;
}

export function ResultCard({ result, index }: ResultCardProps) {
    const typeConfig = {
        mcq: { icon: Check, label: 'Multiple Choice' },
        poll: { icon: MessageSquare, label: 'Poll' },
        'word-cloud': { icon: Cloud, label: 'Word Cloud' },
    };

    const config = typeConfig[result.type];

    return (
        <div className="card space-y-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <config.icon className="h-3 w-3" />
                        <span>{config.label}</span>
                        <span>·</span>
                        <span>Q{index + 1}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground">
                        {result.questionTitle}
                    </h3>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                    {result.totalResponses} responses
                </span>
            </div>

            {result.type === 'word-cloud' && result.wordCloudEntries ? (
                <WordCloudDisplay entries={result.wordCloudEntries} />
            ) : (
                <div className="space-y-2.5">
                    {result.options.map((option) => (
                        <BarResult
                            key={option.id}
                            text={option.text}
                            percentage={option.percentage}
                            count={option.count}
                            isCorrect={option.isCorrect}
                            type={result.type}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

interface BarResultProps {
    text: string;
    percentage: number;
    count: number;
    isCorrect?: boolean;
    type: 'mcq' | 'poll' | 'word-cloud';
}

function BarResult({ text, percentage, count, isCorrect, type }: BarResultProps) {
    return (
        <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-medium text-foreground">
                    {text}
                    {type === 'mcq' && isCorrect && (
                        <Check className="h-3 w-3 text-success" />
                    )}
                </span>
                <span className="text-muted-foreground">
                    {count} ({percentage}%)
                </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                    className={cn(
                        'h-full rounded-full transition-all duration-700 ease-out',
                        type === 'mcq' && isCorrect
                            ? 'bg-success'
                            : type === 'mcq'
                                ? 'bg-muted-foreground/30'
                                : 'bg-primary'
                    )}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

interface WordCloudDisplayProps {
    entries: Array<{ text: string; weight: number }>;
}

function WordCloudDisplay({ entries }: WordCloudDisplayProps) {
    const maxWeight = Math.max(...entries.map((e) => e.weight));

    return (
        <div className="flex flex-wrap items-center justify-center gap-2 py-4">
            {entries.map((entry) => {
                const ratio = entry.weight / maxWeight;
                const fontSize = 0.75 + ratio * 1.25;
                const opacity = 0.4 + ratio * 0.6;

                return (
                    <span
                        key={entry.text}
                        className="rounded-lg px-2 py-0.5 font-medium text-primary transition-transform duration-150 hover:scale-110"
                        style={{
                            fontSize: `${fontSize}rem`,
                            opacity,
                        }}
                    >
                        {entry.text}
                    </span>
                );
            })}
        </div>
    );
}
