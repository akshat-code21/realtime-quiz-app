import { cn } from '@/lib/utils'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md'
}

const Badge = ({ className, variant = 'primary', size = 'md', ...props }: BadgeProps) => {
  const variants = {
    primary: 'bg-accent-primary/10 text-accent-primary dark:bg-accent-primary/20 dark:text-accent-primary',
    secondary: 'bg-gray-100 text-gray-700 dark:bg-dark-secondary dark:text-dark-secondary',
    success: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400',
    warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-400',
    danger: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400',
  }

  const sizes = {
    sm: 'px-2.5 py-1 text-xs font-medium rounded-md',
    md: 'px-3 py-1.5 text-sm font-medium rounded-lg',
  }

  return (
    <span className={cn(variants[variant], sizes[size], className)} {...props} />
  )
}

export { Badge }
