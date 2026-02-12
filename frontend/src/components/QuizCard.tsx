import { Link } from 'react-router-dom'
import { Card, CardBody } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Quiz } from '@/types'
import { Play, Users, Code } from 'lucide-react'

interface QuizCardProps {
  quiz: Quiz
  onJoin?: (quizCode: string) => void
  isHost?: boolean
}

const QuizCard = ({ quiz, onJoin, isHost }: QuizCardProps) => {
  return (
    <Card interactive className="overflow-hidden hover:border-accent-primary dark:hover:border-accent-primary">
      <CardBody className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground-light dark:text-dark-primary line-clamp-2">
              {quiz.title}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-1">
              {quiz.description}
            </p>
          </div>
          <Badge variant={quiz.isLive ? 'success' : 'secondary'}>
            {quiz.isLive ? 'Live' : 'Offline'}
          </Badge>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
          <span>Host: {quiz.host}</span>
        </div>

        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 py-3 border-t border-border-light dark:border-border-dark">
          <div className="flex items-center gap-1">
            <Play className="w-4 h-4" />
            <span>{quiz.questions.length} Questions</span>
          </div>
          <div className="flex items-center gap-1">
            <Code className="w-4 h-4" />
            <span className="font-mono">{quiz.code}</span>
          </div>
        </div>

        <div className="flex gap-2">
          {isHost ? (
            <Link to={`/host/quiz/${quiz.id}`} className="flex-1">
              <Button size="md" className="w-full">
                <Play className="w-4 h-4" />
                Start Quiz
              </Button>
            </Link>
          ) : (
            <Button
              size="md"
              className="flex-1"
              onClick={() => onJoin?.(quiz.code)}
            >
              <Users className="w-4 h-4" />
              Join Quiz
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  )
}

export { QuizCard }
