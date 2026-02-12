import { forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      disabled,
      isLoading,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'font-medium rounded-xl transition-all duration-250 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'

    const variants = {
      primary: 'bg-accent-primary hover:bg-accent-primary/90 text-white dark:text-white',
      secondary:
        'bg-gray-100 hover:bg-gray-200 dark:bg-dark-secondary dark:hover:bg-dark-secondary/80 text-foreground-light dark:text-dark-primary',
      outline:
        'border border-border-light dark:border-border-dark hover:bg-gray-50 dark:hover:bg-dark-secondary text-foreground-light dark:text-dark-primary',
      ghost: 'hover:bg-gray-100 dark:hover:bg-dark-secondary text-foreground-light dark:text-dark-primary',
      danger: 'bg-red-500 hover:bg-red-600 text-white dark:text-white',
    }

    const sizes = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-2.5 text-base',
      lg: 'px-6 py-3 text-lg',
    }

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <span className="animate-spin">⏳</span>}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export { Button }
