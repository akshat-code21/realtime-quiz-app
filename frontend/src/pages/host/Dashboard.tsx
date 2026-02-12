import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { QuizCard } from '@/components/QuizCard'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { mockQuizzes } from '@/data/mockData'
import { Plus, Search } from 'lucide-react'

const HostDashboard = () => {
  const [quizzes, setQuizzes] = useState(mockQuizzes)
  const [searchQuery, setSearchQuery] = useState('')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [newQuizTitle, setNewQuizTitle] = useState('')
  const [newQuizDescription, setNewQuizDescription] = useState('')

  const filteredQuizzes = quizzes.filter(
    (quiz) =>
      quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleCreateQuiz = () => {
    if (newQuizTitle.trim()) {
      const newQuiz = {
        id: String(quizzes.length + 1),
        code: Math.random().toString(36).substring(2, 8).toUpperCase(),
        title: newQuizTitle,
        description: newQuizDescription,
        host: 'You',
        questions: [],
        isLive: false,
        currentQuestionIndex: 0,
        createdAt: new Date(),
      }
      setQuizzes([newQuiz, ...quizzes])
      setNewQuizTitle('')
      setNewQuizDescription('')
      setIsCreateModalOpen(false)
    }
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground-light dark:text-dark-primary">
              Your Quizzes
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage and launch your quizzes
            </p>
          </div>
          <Button
            size="lg"
            onClick={() => setIsCreateModalOpen(true)}
            className="w-full sm:w-auto"
          >
            <Plus className="w-5 h-5" />
            Create Quiz
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          <Input
            placeholder="Search quizzes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Quizzes Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredQuizzes.length > 0 ? (
            filteredQuizzes.map((quiz, index) => (
              <div
                key={quiz.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <QuizCard quiz={quiz} isHost={true} />
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                No quizzes found
              </p>
              <Button onClick={() => setIsCreateModalOpen(true)}>
                Create your first quiz
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Create Quiz Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Quiz"
      >
        <div className="space-y-4">
          <Input
            label="Quiz Title"
            placeholder="Enter quiz title"
            value={newQuizTitle}
            onChange={(e) => setNewQuizTitle(e.target.value)}
          />
          <Input
            label="Description"
            placeholder="Enter quiz description"
            value={newQuizDescription}
            onChange={(e) => setNewQuizDescription(e.target.value)}
          />
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              className="flex-1"
              onClick={handleCreateQuiz}
              disabled={!newQuizTitle.trim()}
            >
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  )
}

export { HostDashboard }
