import { clsx } from 'clsx'

interface Option<T extends string> {
  value: T
  label: string
}

interface ToggleGroupProps<T extends string> {
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  label?: string
}

export function ToggleGroup<T extends string>({ options, value, onChange, label }: ToggleGroupProps<T>) {
  return (
    <div>
      {label && <p className="text-sm font-medium text-text-secondary dark:text-zinc-400 mb-2">{label}</p>}
      <div className="inline-flex rounded-apple bg-surface-grouped dark:bg-zinc-800 p-1 gap-0.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={clsx(
              'px-4 py-1.5 rounded-[8px] text-sm font-medium transition-all duration-200 select-none',
              value === opt.value
                ? 'bg-white dark:bg-zinc-700 text-text-primary dark:text-white shadow-sm'
                : 'text-text-secondary dark:text-zinc-400 hover:text-text-primary dark:hover:text-white',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
