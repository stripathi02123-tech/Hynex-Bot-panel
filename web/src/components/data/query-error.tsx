import { CircleAlert, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function QueryError({ error, retry, title = 'Could not load this information' }: { error: Error; retry: () => void; title?: string }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-4 rounded-[18px] border border-danger/35 bg-danger-soft/50 px-5 py-4 text-sm">
      <CircleAlert className="size-5 shrink-0 text-danger" aria-hidden />
      <div className="min-w-0 flex-1"><p className="font-semibold text-foreground">{title}</p><p className="mt-1 text-muted-foreground">{error.message}</p></div>
      <Button type="button" size="sm" variant="outline" onClick={retry}><RotateCw className="size-4" aria-hidden /> Try again</Button>
    </div>
  )
}
