import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import type { QuestionResult } from '@/types';

interface ResultCardProps {
    result: QuestionResult;
    index: number;
}

export function ResultCard({ result, index }: ResultCardProps) {
    const maxCount = Math.max(...result.options.map((o) => o.count), 1);

    return (
        <div className="card-elevated space-y-5">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted font-mono text-xs font-bold text-muted-foreground">
                        {index + 1}
                    </span>
                    <div>
                        <h3 className="font-display text-base font-semibold text-foreground">
                            {result.questionTitle}
                        </h3>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline">
                        {result.type === 'mcq' ? 'MCQ' : result.type === 'poll' ? 'Poll' : 'Word Cloud'}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                        {result.totalResponses} responses
                    </span>
                </div>
            </div>

            {result.type === 'word-cloud' ? (
                <WordCloudDisplay words={result.options.map((o) => ({ text: o.text, count: o.count }))} />
            ) : (
                <div className="space-y-3">
                    {result.options.map((option) => {
                        const percentage =
                            result.totalResponses > 0
                                ? Math.round((option.count / result.totalResponses) * 100)
                                : 0;
                        const barWidth = maxCount > 0 ? (option.count / maxCount) * 100 : 0;

                        return (
                            <div key={option.id} className="space-y-1.5">
                                <div className="flex items-center justify-between text-sm">
                                    <span
                                        className={cn(
                                            'font-medium',
                                            option.isCorrect ? 'text-success' : 'text-foreground'
                                        )}
                                    >
                                        {option.text}
                                        {option.isCorrect && (
                                            <span className="ml-1.5 text-xs text-success">✓</span>
                                        )}
                                    </span>
                                    <span className="font-mono text-xs tabular-nums text-muted-foreground">
                                        {percentage}% · {option.count}
                                    </span>
                                </div>
                                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                                    <div
                                        className={cn(
                                            'h-full rounded-full animate-bar-grow transition-all duration-500',
                                            option.isCorrect
                                                ? 'bg-success'
                                                : 'bg-primary/70'
                                        )}
                                        style={{ width: `${barWidth}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function WordCloudDisplay({ words }: { words: { text: string; count: number }[] }) {
    const maxCount = Math.max(...words.map((w) => w.count), 1);

    return (
        <div className="flex flex-wrap gap-2.5 py-2">
            {words.map((word, idx) => {
                const scale = 0.7 + (word.count / maxCount) * 0.6;
                return (
                    <span
                        key={idx}
                        className="animate-scale-in inline-flex items-center rounded-xl bg-primary/8 px-3.5 py-2 font-display font-semibold text-primary transition-all duration-200 hover:bg-primary/15 hover:scale-105"
                        style={{
                            fontSize: `${scale}rem`,
                            animationDelay: `${idx * 40}ms`,
                        }}
                    >
                        {word.text}
                    </span>
                );
            })}
        </div>
    );
}
