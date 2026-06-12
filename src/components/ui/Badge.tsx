import { clsx } from 'clsx'

type Variant = 'purple' | 'blue' | 'zinc' | 'green' | 'red'

const styles: Record<Variant, string> = {
  purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  blue:   'bg-blue-100   text-blue-700   dark:bg-blue-900/30   dark:text-blue-400',
  zinc:   'bg-zinc-100   text-zinc-600   dark:bg-zinc-800      dark:text-zinc-400',
  green:  'bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400',
  red:    'bg-red-100    text-red-600    dark:bg-red-900/30    dark:text-red-400',
}

export function Badge({ variant = 'zinc', children }: { variant?: Variant; children: React.ReactNode }) {
  return (
    <span className={clsx('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', styles[variant])}>
      {children}
    </span>
  )
}
