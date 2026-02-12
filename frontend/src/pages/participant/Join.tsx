import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { mockQuizzes } from '@/data/mockData'
import { Code2, Users } from 'lucide-react'

const ParticipantJoin = () => {
  const navigate = useNavigate()
  const [quizCode, setQuizCode] = useState('')
  const [participantName, setParticipantName] = useState('')
  const [error, setError] = useState('')

  const handleJoin = () => {
    setError('')

    if (!participantName.trim()) {
      setError('Please enter your name')
      return
    }

    if (!quizCode.trim()) {
      setError('Please enter a quiz code')
      return
    }

    const quiz = mockQuizzes.find(
      (q) => q.code.toUpperCase() === quizCode.toUpperCase()
    )

    if (!quiz) {
      setError('Quiz code not found. Please check and try again.')
      return
    }

    // Navigate to participant quiz view (you can pass state if needed)
    navigate(`/participant/quiz/${quiz.id}`, {
      state: { participantName, quizCode: quiz.code },
    })
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJoin()
    }
  }

  return (
    <Layout>
      <div className="min-h-screen flex items-center justify-center -mx-4 -my-8 px-4 py-8">
        <Card className="w-full max-w-md">
          <CardBody className="space-y-6">
            <div className="text-center space-y-2">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-accent-primary/10 dark:bg-accent-primary/20 rounded-2xl">
                  <Users className="w-8 h-8 text-accent-primary" />
                </div>
              </div>
              <h1 className="text-2xl font-bold text-foreground-light dark:text-dark-primary">
                Join Quiz
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Enter your name and quiz code to join
              </p>
            </div>

            <div className="space-y-4">
              <Input
                label="Your Name"
                placeholder="Enter your name"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                onKeyPress={handleKeyPress}
                error={error && !participantName.trim() ? error : undefined}
              />

              <Input
                label="Quiz Code"
                placeholder="Enter quiz code"
                value={quizCode}
                onChange={(e) => setQuizCode(e.target.value.toUpperCase())}
                onKeyPress={handleKeyPress}
                maxLength={6}
                error={error && !quizCode.trim() ? error : undefined}
              />

              {error && (
                <div className="p-3 bg-red-100 dark:bg-red-950 border border-red-300 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
                </div>
              )}

              <Button
                onClick={handleJoin}
                size="lg"
                className="w-full"
                disabled={!participantName.trim() || !quizCode.trim()}
              >
                <Code2 className="w-5 h-5" />
                Join Quiz
              </Button>
            </div>

            {/* Example Codes */}
            <div className="pt-4 border-t border-border-light dark:border-border-dark">
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Available quiz codes:
              </p>
              <div className="flex flex-wrap gap-2">
                {mockQuizzes.slice(0, 3).map((quiz) => (
                  <button
                    key={quiz.id}
                    onClick={() => setQuizCode(quiz.code)}
                    className="px-3 py-1.5 text-sm font-mono bg-gray-100 dark:bg-dark-secondary hover:bg-gray-200 dark:hover:bg-dark-secondary/80 rounded-lg transition-colors text-foreground-light dark:text-dark-primary"
                  >
                    {quiz.code}
                  </button>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  )
}

export { ParticipantJoin }
