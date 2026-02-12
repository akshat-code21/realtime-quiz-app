import { cn } from '@/lib/utils'

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {}

const Skeleton = ({ className, ...props }: SkeletonProps) => (
  <div
    className={cn(
      'bg-gray-200 dark:bg-dark-secondary rounded-lg animate-pulse',
      className
    )}
    {...props}
  />
)

export { Skeleton }
