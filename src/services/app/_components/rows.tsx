import { cn } from '@/lib/utils'

/** 이름과 값을 줄마다 적는 표 */
export function Rows({ rows, className, wide }: { rows: { name: string; value: React.ReactNode }[]; className?: string; /** 값이 긴 글이면 이름을 왼쪽에 두고 글을 넓게 쓴다. */ wide?: boolean }) {
  return (
    <dl className={cn('border-t border-foreground text-body', className)}>
      {rows.map(({ name, value }) => (
        <div key={name} className={cn('border-b border-border py-3.5', wide ? 'grid gap-x-8 gap-y-1 sm:grid-cols-[8.5rem_1fr]' : 'flex justify-between gap-6')}>
          <dt className={cn('shrink-0', wide ? 'font-medium' : 'text-muted-foreground')}>{name}</dt>
          <dd className={wide ? 'text-pretty text-soft-foreground' : 'text-right text-pretty'}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
