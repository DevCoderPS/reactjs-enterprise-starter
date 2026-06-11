import { HTMLAttributes } from 'react'
import { clsx } from 'clsx'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddings = { none: '', sm: 'p-4', md: 'p-5', lg: 'p-6' }

export function Card({ padding = 'md', className, children, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-apple-lg bg-white dark:bg-zinc-900 border border-separator dark:border-zinc-800 shadow-apple',
        paddings[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
