import { cn } from '@/lib/utils'

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean
}

const Card = ({ className, interactive, ...props }: CardProps) => (
  <div
    className={cn(
      'bg-white dark:bg-dark-secondary rounded-2xl shadow-md dark:shadow-dark-md border border-border-light dark:border-border-dark',
      interactive && 'cursor-pointer hover:shadow-lg dark:hover:shadow-dark-lg transition-all duration-250 hover:border-accent-primary dark:hover:border-accent-primary',
      className
    )}
    {...props}
  />
)

const CardHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('px-6 py-4 border-b border-border-light dark:border-border-dark', className)} {...props} />
)

const CardBody = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('px-6 py-4', className)} {...props} />
)

const CardFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('px-6 py-4 border-t border-border-light dark:border-border-dark flex gap-3', className)}
    {...props}
  />
)

export { Card, CardHeader, CardBody, CardFooter }
