import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ResultsChart } from '@/components/ResultsChart'
import { mockQuizzes, mockResults } from '@/data/mockData'
import { ArrowLeft, Play, Pause, Users, Clock } from 'lucide-react'

const HostQuiz = () => {
  const { quizId } = useParams()
  const navigate = useNavigate()
  const quiz = mockQuizzes.find((q) => q.id === quizId)
  const [isLive, setIsLive] = useState(quiz?.isLive || false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [showResults, setShowResults] = useState(false)
  const [participants, setParticipants] = useState(45)

  if (!quiz) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Quiz not found</p>
          <Button onClick={() => navigate('/host/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </Layout>
    )
  }

  const currentQuestion = quiz.questions[currentQuestionIndex]
  const result = mockResults[currentQuestionIndex]

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setShowResults(false)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
      setShowResults(false)
    }
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('/host/dashboard')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-dark-secondary rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-foreground-light dark:text-dark-primary" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground-light dark:text-dark-primary">
              {quiz.title}
            </h1>
          </div>
          <Button
            onClick={() => setIsLive(!isLive)}
            variant={isLive ? 'danger' : 'primary'}
          >
            {isLive ? (
              <>
                <Pause className="w-4 h-4" />
                End Live
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Go Live
              </>
            )}
          </Button>
        </div>

        {/* Status Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardBody className="text-center">
              <p className="text-gray-600 dark:text-gray-400 text-sm">Status</p>
              <Badge
                variant={isLive ? 'success' : 'secondary'}
                className="mt-2 justify-center"
              >
                {isLive ? 'Live' : 'Offline'}
              </Badge>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <p className="text-gray-600 dark:text-gray-400 text-sm">Participants</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Users className="w-5 h-5 text-accent-primary" />
                <span className="text-xl font-bold text-foreground-light dark:text-dark-primary">
                  {participants}
                </span>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <p className="text-gray-600 dark:text-gray-400 text-sm">Code</p>
              <p className="text-xl font-mono font-bold text-accent-primary mt-2">
                {quiz.code}
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="text-center">
              <p className="text-gray-600 dark:text-gray-400 text-sm">Progress</p>
              <p className="text-xl font-bold text-foreground-light dark:text-dark-primary mt-2">
                {currentQuestionIndex + 1}/{quiz.questions.length}
              </p>
            </CardBody>
          </Card>
        </div>

        {/* Question Card */}
        <Card>
          <CardBody className="space-y-6">
            {/* Timer */}
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-foreground-light dark:text-dark-primary">
                {currentQuestion.text}
              </h2>
              <div className="flex items-center gap-2 bg-accent-primary/10 dark:bg-accent-primary/20 px-4 py-2 rounded-lg">
                <Clock className="w-5 h-5 text-accent-primary" />
                <span className="font-bold text-accent-primary">
                  {currentQuestion.timeLimit}s
                </span>
              </div>
            </div>

            {/* Results Section */}
            {currentQuestion.type === 'mcq' && result && 'answers' in result && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground-light dark:text-dark-primary">
                    Results
                  </h3>
                  <Badge>{result.answers.reduce((sum, a) => sum + a.count, 0)} responses</Badge>
                </div>
                <ResultsChart
                  options={result.options}
                  answers={result.answers}
                  type="bar"
                />
              </div>
            )}

            {currentQuestion.type === 'poll' && result && 'answers' in result && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground-light dark:text-dark-primary">
                    Live Poll Results
                  </h3>
                  <Badge>{result.answers.reduce((sum, a) => sum + a.count, 0)} votes</Badge>
                </div>
                <ResultsChart
                  options={result.options}
                  answers={result.answers}
                  type="bar"
                />
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-3 pt-4 border-t border-border-light dark:border-border-dark">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
                className="flex-1"
              >
                Previous
              </Button>
              <Button
                onClick={() => setShowResults(!showResults)}
                variant="secondary"
                className="flex-1"
              >
                {showResults ? 'Hide Results' : 'Show Results'}
              </Button>
              <Button
                onClick={handleNext}
                disabled={currentQuestionIndex === quiz.questions.length - 1}
                className="flex-1"
              >
                Next
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  )
}

export { HostQuiz }
