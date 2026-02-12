import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Layout } from '@/components/Layout'
import { BarChart3, Users, Zap } from 'lucide-react'

const Home = () => {
  return (
    <Layout>
      <div className="space-y-16">
        {/* Hero Section */}
        <div className="text-center space-y-6 py-12 md:py-20 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground-light dark:text-dark-primary text-balance">
            Real-time Quizzes Made Simple
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-balance">
            Create engaging quizzes, polls, and word clouds. Engage your audience instantly with live results.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link to="/host/dashboard">
              <Button size="lg" className="w-full sm:w-auto">
                <BarChart3 className="w-5 h-5" />
                Host a Quiz
              </Button>
            </Link>
            <Link to="/participant/join">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                <Users className="w-5 h-5" />
                Join Quiz
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: <BarChart3 className="w-8 h-8" />,
              title: 'Multiple Question Types',
              description: 'MCQ, Polls, and Word Clouds for diverse engagement',
            },
            {
              icon: <Zap className="w-8 h-8" />,
              title: 'Live Results',
              description: 'Real-time feedback with instant result visualization',
            },
            {
              icon: <Users className="w-8 h-8" />,
              title: 'Audience Engagement',
              description: 'Connect with participants and drive interactive sessions',
            },
          ].map((feature, index) => (
            <div
              key={index}
              className="bg-white dark:bg-dark-secondary rounded-2xl p-6 border border-border-light dark:border-border-dark hover:shadow-lg dark:hover:shadow-dark-lg transition-all duration-250 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="text-accent-primary mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-foreground-light dark:text-dark-primary mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export { Home }
