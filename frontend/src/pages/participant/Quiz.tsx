import { useState } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { MCQQuestion } from '@/components/MCQQuestion'
import { PollQuestion } from '@/components/PollQuestion'
import { WordCloudQuestion } from '@/components/WordCloudQuestion'
import { mockQuizzes, mockResults } from '@/data/mockData'
import { ArrowLeft, CheckCircle } from 'lucide-react'

const ParticipantQuiz = () => {
  const { quizId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const participantName = location.state?.participantName || 'Guest'
  const quiz = mockQuizzes.find((q) => q.id === quizId)
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [isSubmitted, setIsSubmitted] = useState(false)

  if (!quiz) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400 mb-4">Quiz not found</p>
          <Button onClick={() => navigate('/participant/join')}>
            Back to Join
          </Button>
        </div>
      </Layout>
    )
  }

  const currentQuestion = quiz.questions[currentQuestionIndex]
  const result = mockResults[currentQuestionIndex]
  const isAnswered = currentQuestion.id in answers

  const handleAnswer = (answer: string) => {
    setAnswers({
      ...answers,
      [currentQuestion.id]: answer,
    })
  }

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSubmitQuiz = () => {
    setIsSubmitted(true)
  }

  if (isSubmitted) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center -mx-4 -my-8 px-4 py-8">
          <Card className="w-full max-w-md">
            <CardBody className="text-center space-y-6">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-green-100 dark:bg-green-950 rounded-full">
                  <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground-light dark:text-dark-primary mb-2">
                  Quiz Completed!
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Thank you for participating, {participantName}!
                </p>
              </div>

              <div className="bg-gray-100 dark:bg-dark-secondary rounded-xl p-4 space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Questions Answered
                </p>
                <p className="text-3xl font-bold text-accent-primary">
                  {Object.keys(answers).length}/{quiz.questions.length}
                </p>
              </div>

              <Button
                onClick={() => navigate('/participant/join')}
                className="w-full"
              >
                Join Another Quiz
              </Button>
            </CardBody>
          </Card>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('/participant/join')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-dark-secondary rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-foreground-light dark:text-dark-primary" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground-light dark:text-dark-primary">
              {quiz.title}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Welcome, {participantName}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-foreground-light dark:text-dark-primary">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </span>
            <Badge variant="primary">
              {Object.keys(answers).length} answered
            </Badge>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-dark-secondary rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-accent-primary to-accent-secondary transition-all duration-300"
              style={{
                width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Question Card */}
        <Card>
          <CardBody className="space-y-6">
            {currentQuestion.type === 'mcq' && (
              <MCQQuestion
                question={currentQuestion}
                onAnswer={handleAnswer}
                isAnswered={isAnswered}
                selectedAnswer={answers[currentQuestion.id]}
                showResults={false}
              />
            )}

            {currentQuestion.type === 'poll' && (
              <PollQuestion
                question={currentQuestion}
                onAnswer={handleAnswer}
                isAnswered={isAnswered}
                selectedAnswer={answers[currentQuestion.id]}
                showResults={false}
              />
            )}

            {currentQuestion.type === 'wordcloud' && (
              <WordCloudQuestion
                question={currentQuestion}
                onAnswer={handleAnswer}
                isAnswered={isAnswered}
                selectedAnswer={answers[currentQuestion.id]}
                showResults={false}
              />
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
              {currentQuestionIndex === quiz.questions.length - 1 ? (
                <Button
                  onClick={handleSubmitQuiz}
                  className="flex-1"
                  variant={
                    Object.keys(answers).length === quiz.questions.length
                      ? 'primary'
                      : 'secondary'
                  }
                >
                  Submit Quiz
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  disabled={!isAnswered}
                  className="flex-1"
                >
                  Next
                </Button>
              )}
            </div>
          </CardBody>
        </Card>
      </div>
    </Layout>
  )
}

export { ParticipantQuiz }
