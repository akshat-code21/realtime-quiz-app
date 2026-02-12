import { useState } from 'react'
import { Question } from '@/types'
import { Answer } from '@/types'

interface PollQuestionProps {
  question: Question
  onAnswer: (answer: string) => void
  isAnswered?: boolean
  selectedAnswer?: string
  showResults?: boolean
  results?: Answer[]
}

const PollQuestion = ({
  question,
  onAnswer,
  isAnswered,
  selectedAnswer,
  showResults,
  results,
}: PollQuestionProps) => {
  const [selected, setSelected] = useState<string | null>(selectedAnswer || null)

  const handleSelect = (option: string) => {
    if (!isAnswered) {
      setSelected(option)
      onAnswer(option)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground-light dark:text-dark-primary mb-4">
          {question.text}
        </h2>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {showResults ? 'Live Results' : 'Pick your choice'}
        </span>
      </div>

      <div className="space-y-3">
        {question.options?.map((option, index) => {
          const result = results?.find((r) => r.optionId === option)
          const percentage = result?.percentage || 0
          const isSelected = selected === option

          return (
            <button
              key={option}
              onClick={() => handleSelect(option)}
              disabled={isAnswered || showResults}
              className="w-full text-left"
            >
              <div
                className={`
                  relative p-4 rounded-xl border-2 transition-all duration-250 overflow-hidden
                  ${
                    isSelected
                      ? 'border-accent-primary bg-accent-primary/10 dark:bg-accent-primary/20'
                      : 'border-border-light dark:border-border-dark hover:border-accent-primary dark:hover:border-accent-primary'
                  }
                  ${showResults ? 'border-accent-primary' : ''}
                  disabled:cursor-not-allowed
                `}
              >
                <div
                  className="absolute inset-0 bg-accent-primary/5 dark:bg-accent-primary/10 transition-all duration-500"
                  style={{ width: showResults ? `${percentage}%` : '0%' }}
                />
                <div className="relative flex items-center justify-between">
                  <span className="font-medium text-foreground-light dark:text-dark-primary">
                    {option}
                  </span>
                  {showResults && (
                    <span className="text-sm font-semibold text-accent-primary">
                      {percentage}%
                    </span>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export { PollQuestion }
