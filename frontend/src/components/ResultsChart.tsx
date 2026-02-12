import { Answer } from '@/types'

interface ResultsChartProps {
  options: string[]
  answers: Answer[]
  type: 'bar' | 'pie'
}

const ResultsChart = ({ options, answers, type }: ResultsChartProps) => {
  const maxCount = Math.max(...answers.map((a) => a.count), 1)

  if (type === 'bar') {
    return (
      <div className="space-y-4">
        {options.map((option, index) => {
          const answer = answers[index] || { optionId: option, count: 0, percentage: 0 }
          const percentage = answer.percentage

          return (
            <div key={option} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-medium text-foreground-light dark:text-dark-primary">
                  {option}
                </span>
                <span className="text-sm text-accent-primary font-semibold">
                  {answer.count} ({percentage}%)
                </span>
              </div>
              <div className="w-full h-2 bg-gray-200 dark:bg-dark-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  // Pie chart representation using circles
  return (
    <div className="flex flex-wrap gap-4 justify-center">
      {answers.map((answer) => {
        const size = Math.sqrt(answer.percentage) * 2 + 3
        return (
          <div key={answer.optionId} className="flex flex-col items-center gap-2">
            <div
              className="rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-white font-bold text-lg"
              style={{
                width: `${size * 4}px`,
                height: `${size * 4}px`,
              }}
            >
              {answer.percentage}%
            </div>
            <span className="text-xs text-center text-gray-600 dark:text-gray-400 max-w-16">
              {answer.optionId}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export { ResultsChart }
