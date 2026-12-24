import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Stat({ label, value, hint, tone, className, icon }: { label: string; value: ReactNode; hint?: ReactNode; tone?: 'brand' | 'orange' | 'danger'; className?: string; icon?: ReactNode }) {
  return (
    <div className={cn('rounded-[20px] border bg-surface px-5 py-4 shadow-[0_8px_28px_-22px_#00000080]', className)}>
      <div className="flex items-center justify-between gap-3"><p className="text-[13px] font-semibold text-muted-foreground">{label}</p>{icon && <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-brand-soft text-brand-text" aria-hidden>{icon}</span>}</div>
      <p
        className={cn(
          'mt-2 font-display text-[30px] leading-none font-bold tracking-[-0.02em] tabular-nums',
          tone === 'brand' && 'text-brand-text',
          tone === 'orange' && 'text-orange-text',
          tone === 'danger' && 'text-danger',
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-2.5 text-[12.5px] text-faint-foreground">{hint}</p>}
    </div>
  )
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      {icon && <div className="mb-5 flex size-14 items-center justify-center rounded-[16px] bg-brand-soft text-brand-text">{icon}</div>}
      <p className="font-display text-[19px] font-bold tracking-[-0.01em]">{title}</p>
      {text && <p className="mt-2 max-w-[46ch] text-[14.5px] leading-relaxed text-muted-foreground">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/** Compact segmented control shared by dashboard and management pages. */
export function Segmented<T extends string>({ value, onChange, options, className, label = 'Options' }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; className?: string; label?: string }) {
  return (
    <div className={cn('inline-flex gap-0.5 rounded-[14px] bg-surface-2 p-1', className)} role="tablist" aria-label={label}>
      {options.map((o, index) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          tabIndex={o.value === value ? 0 : -1}
          onClick={() => onChange(o.value)}
          onKeyDown={(event) => {
            const next = event.key === 'ArrowRight' ? (index + 1) % options.length : event.key === 'ArrowLeft' ? (index - 1 + options.length) % options.length : event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : -1
            if (next < 0) return
            event.preventDefault()
            onChange(options[next].value)
            event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
          }}
          className={cn(
            'inline-flex h-9 items-center gap-2 rounded-[10px] px-3.5 text-[14px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            o.value === value ? 'bg-surface text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
