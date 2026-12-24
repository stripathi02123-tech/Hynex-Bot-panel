import { BRAND_NAME } from '@/lib/brand'
import { cn } from '@/lib/utils'

/** A cloud with an H at its core: a home for always-on bots. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8 shrink-0', className)} aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-brand" />
      <path d="M9 22.5a4.5 4.5 0 0 1-.2-9A7.3 7.3 0 0 1 22.5 12a5.3 5.3 0 0 1 .5 10.5H9Z" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12.5 21v-5m7 5v-5m-7 2.5h7" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ className, name = BRAND_NAME }: { className?: string; name?: string }) {
  const standard = name === BRAND_NAME
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2.5', className)}>
      <Mark className="size-8 sm:size-9" />
      <span className="min-w-0 leading-none">
        <span className="block truncate font-display text-[15px] font-bold tracking-[-0.035em] sm:text-[17px]">{standard ? 'Hynexcloud' : name}</span>
        {standard && <span className="mt-1 block text-[9px] font-semibold tracking-[0.17em] text-muted-foreground uppercase sm:text-[10px]">Bot Panel</span>}
      </span>
    </span>
  )
}
