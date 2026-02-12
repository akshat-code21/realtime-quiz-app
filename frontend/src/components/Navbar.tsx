import { Link } from 'react-router-dom'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { BarChart3 } from 'lucide-react'

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-40 bg-white dark:bg-dark border-b border-border-light dark:border-border-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-xl text-accent-primary hover:opacity-80 transition-opacity"
          >
            <BarChart3 className="w-6 h-6" />
            <span>Quiz Pro</span>
          </Link>

          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  )
}

export { Navbar }
