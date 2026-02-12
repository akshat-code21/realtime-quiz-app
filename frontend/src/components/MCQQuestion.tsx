import { useState } from 'react'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Question } from '@/types'

interface MCQQuestionProps {
  question: Question
  onAnswer: (answer: string) => void
  isAnswered?: boolean
  selectedAnswer?: string
  showResults?: boolean
  correctAnswer?: string
}

const MCQQuestion = ({
  question,
  onAnswer,
  isAnswered,
  selectedAnswer,
  showResults,
  correctAnswer,
}: MCQQuestionProps) => {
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
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Choose one answer
          </span>
          <span className="text-sm font-medium text-accent-primary">
            {question.timeLimit}s
          </span>
        </div>
      </div>

      <div className="space-y-3">
        {question.options?.map((option) => {
          const isSelected = selected === option
          const isCorrect = option === correctAnswer
          const isWrong = showResults && isSelected && option !== correctAnswer

          return (
            <button
              key={option}
              onClick={() => handleSelect(option)}
              disabled={isAnswered || showResults}
              className={`
                w-full p-4 rounded-xl border-2 transition-all duration-250 text-left font-medium
                ${
                  isSelected
                    ? 'border-accent-primary bg-accent-primary/10 dark:bg-accent-primary/20 text-accent-primary'
                    : 'border-border-light dark:border-border-dark hover:border-accent-primary dark:hover:border-accent-primary bg-white dark:bg-dark-secondary text-foreground-light dark:text-dark-primary'
                }
                ${isCorrect && showResults ? 'border-green-500 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400' : ''}
                ${isWrong ? 'border-red-500 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400' : ''}
                disabled:cursor-not-allowed
              `}
            >
              <div className="flex items-center justify-between">
                <span>{option}</span>
                {showResults && isCorrect && (
                  <span className="text-lg">✓</span>
                )}
                {showResults && isWrong && (
                  <span className="text-lg">✗</span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export { MCQQuestion }
