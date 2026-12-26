import { shortDay, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import type { FileDays } from '@/lib/studio'
import { cn } from '@/lib/utils'

/** 녹음한 날부터 파일 삭제일까지를 한 줄에 놓는다. 색이 있는 동안 내려받을 수 있다. */
export function FileLine({ days, className }: { days: FileDays; className?: string }) {
  const { record, send, until, erase } = days
  const marks: { name: string; day: Day; note: string }[] = [
    { name: '녹음일', day: record, note: '' },
    { name: '파일 발송일', day: send, note: '다운로드 링크 문자 발송' },
    { name: '파일 삭제일', day: erase, note: `${shortDay(until)}까지 다운로드 가능` },
  ]
  return (
    <ol className={cn('grid sm:grid-cols-[1fr_2.4fr_1.1fr]', className)}>
      {marks.map(({ name, day, note }, index) => (
        <li key={name} className="relative pb-9 pl-8 last:pb-0 sm:pt-9 sm:pb-0 sm:pl-0">
          <span aria-hidden="true" className={cn('absolute top-2 left-[0.3125rem] h-full w-0.5 sm:top-[0.3125rem] sm:left-0 sm:h-0.5 sm:w-full', index === 1 ? 'bg-teal' : index === 0 ? 'bg-border-strong' : 'hidden')} />
          <span aria-hidden="true" className={cn('absolute top-1.5 left-0 size-3 rounded-full sm:top-0', index === 1 ? 'bg-teal' : index === 2 ? 'border-2 border-foreground bg-background' : 'bg-foreground')} />
          <p className="text-label text-soft-foreground">{name}</p>
          <p className="num mt-1 text-[2rem] leading-none font-medium tracking-[-0.02em] sm:text-[2.75rem]">{shortDay(day)}<span className="ml-1.5 font-sans text-body tracking-normal text-muted-foreground">{WEEKDAYS[weekday(day)]}</span></p>
          {note ? <p className="mt-2 pr-4 text-label text-pretty text-muted-foreground">{note}</p> : null}
        </li>
      ))}
    </ol>
  )
}
