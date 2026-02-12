import { Question } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { motion } from "framer-motion" // Assuming framer-motion might be installed? If not, use standard div with Tailwind animations.

// I'll stick to Tailwind for safety as framer-motion wasn't explicitly confirmed as installed, 
// though requested "Smooth animations". I'll use data attributes for state.

interface QuestionDisplayProps {
  question: Question;
  onAnswer: (answerIndex: number) => void;
}

export function QuestionDisplay({ question, onAnswer }: QuestionDisplayProps) {
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (index: number) => {
    setSelected(index);
    onAnswer(index);
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="space-y-4 text-center">
        <span className="inline-block px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold uppercase tracking-wider">
          {question.type}
        </span>
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-balance">
          {question.question}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
        {question.options?.map((option, index) => (
          <button
            key={index}
            onClick={() => handleSelect(index)}
            className={cn(
              "relative p-6 h-32 md:h-40 text-left rounded-2xl border-2 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]",
              "flex flex-col justify-center",
              selected === index
                ? "border-primary bg-primary/10 shadow-[0_0_30px_-5px_var(--color-primary)]"
                : "border-border bg-card hover:border-primary/50 hover:bg-secondary/50"
            )}
          >
            <span className={cn(
              "text-3xl font-black opacity-20 absolute top-4 right-6 transition-colors",
               selected === index ? "text-primary" : "text-muted-foreground"
            )}>
              {String.fromCharCode(65 + index)}
            </span>
            <span className="text-xl md:text-2xl font-semibold pr-8">{option}</span>
          </button>
        ))}
      </div>
      
      {/* Progress / Timer Bar */}
      <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
        <div className="h-full bg-primary w-full animate-[progress_30s_linear]" style={{ animationDuration: `${question.timeLimit || 30}s` }} />
      </div>
    </div>
  );
}
