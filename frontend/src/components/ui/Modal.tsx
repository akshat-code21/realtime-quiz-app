import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg'
}

const Modal = ({ isOpen, onClose, title, children, size = 'md' }: ModalProps) => {
  if (!isOpen) return null

  const sizes = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/50 dark:bg-black/70"
        onClick={onClose}
      />
      <div className={cn('relative bg-white dark:bg-dark-secondary rounded-2xl shadow-lg dark:shadow-dark-lg p-6 w-full mx-4', sizes[size], 'animate-fade-in')}>
        <div className="flex items-center justify-between mb-4">
          {title && <h2 className="text-xl font-semibold text-foreground-light dark:text-dark-primary">{title}</h2>}
          <button
            onClick={onClose}
            className="ml-auto p-1 hover:bg-gray-100 dark:hover:bg-dark-secondary rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-foreground-light dark:text-dark-primary" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  )
}

export { Modal }
