import { clsx } from 'clsx'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  /** Optional label shown beneath the spinner */
  label?: string
}

const sizes = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
}

/**
 * Common loading spinner — a layered, colourful 3D-style ring loader
 * (inspired by https://uiverse.io/dimasptrautmaa/kind-eel-48),
 * re-implemented with Tailwind + CSS custom properties so it themes
 * correctly in light/dark mode and scales via `size`.
 *
 * Usage:
 *   <Spinner />                      // default, centered
 *   <Spinner size="sm" />            // inline, e.g. inside a button
 *   <Spinner label="Loading users…" />
 */
export function Spinner({ size = 'md', className, label }: SpinnerProps) {
  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3', className)}>
      <div className={clsx('relative', sizes[size])}>
        {/* Outer ring */}
        <span className="absolute inset-0 rounded-full border-[3px] border-brand-200 dark:border-brand-900/40" />
        {/* Spinning gradient ring */}
        <span
          className="absolute inset-0 rounded-full border-[3px] border-transparent animate-spin"
          style={{
            borderTopColor: 'var(--spinner-c1, #5b74f7)',
            borderRightColor: 'var(--spinner-c2, #a78bfa)',
            animationDuration: '0.9s',
          }}
        />
        {/* Inner counter-spinning ring for the layered 3D effect */}
        <span
          className="absolute inset-[3px] rounded-full border-[3px] border-transparent"
          style={{
            borderBottomColor: 'var(--spinner-c3, #34d399)',
            borderLeftColor: 'var(--spinner-c4, #fb923c)',
            animation: 'spin 1.4s linear infinite reverse',
          }}
        />
        {/* Core dot */}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
        </span>
      </div>
      {label && (
        <p className="text-sm text-text-secondary dark:text-zinc-400 animate-pulse">{label}</p>
      )}
    </div>
  )
}

/**
 * Full-area loading state — drop into any container that needs a
 * centered spinner with consistent vertical padding.
 */
export function LoadingState({ label = 'Loading…', className }: { label?: string; className?: string }) {
  return (
    <div className={clsx('flex items-center justify-center py-16', className)}>
      <Spinner size="md" label={label} />
    </div>
  )
}
