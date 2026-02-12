import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Question } from '@/types'

interface WordCloudWord {
  text: string
  count: number
  size: 'small' | 'medium' | 'large'
}

interface WordCloudQuestionProps {
  question: Question
  onAnswer: (answer: string) => void
  isAnswered?: boolean
  selectedAnswer?: string
  showResults?: boolean
  words?: WordCloudWord[]
}

const WordCloudQuestion = ({
  question,
  onAnswer,
  isAnswered,
  selectedAnswer,
  showResults,
  words,
}: WordCloudQuestionProps) => {
  const [input, setInput] = useState(selectedAnswer || '')

  const handleSubmit = () => {
    if (input.trim() && !isAnswered) {
      onAnswer(input.trim())
      setInput('')
    }
  }

  const sizeClasses = {
    small: 'text-lg',
    medium: 'text-2xl',
    large: 'text-4xl',
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground-light dark:text-dark-primary mb-4">
          {question.text}
        </h2>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {showResults ? 'Word Cloud Results' : 'Type your answer and submit'}
        </span>
      </div>

      {showResults && words && words.length > 0 ? (
        <div className="bg-white dark:bg-dark-secondary rounded-2xl p-8 border border-border-light dark:border-border-dark">
          <div className="flex flex-wrap gap-4 justify-center items-center">
            {words.map((word) => (
              <div
                key={word.text}
                className={`
                  font-bold text-accent-primary opacity-80 hover:opacity-100 transition-opacity
                  ${sizeClasses[word.size]}
                `}
              >
                {word.text}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-6 text-center">
            {words.reduce((sum, w) => sum + w.count, 0)} responses
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                handleSubmit()
              }
            }}
            placeholder="Enter your answer..."
            disabled={isAnswered}
          />
          <Button
            onClick={handleSubmit}
            disabled={!input.trim() || isAnswered}
            className="w-full"
          >
            Submit
          </Button>
        </div>
      )}
    </div>
  )
}

export { WordCloudQuestion }
