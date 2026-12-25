'use client'

import { clock, dayLabel, lengthLabel, type Minute } from '@/lib/booking'
import { DAY_NOTE } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { pageTitle, RentCalendar, textLink } from '@/services/app/_components'
import type { Draft } from './use-draft'

const PARTS: { name: string; from: Minute; to: Minute }[] = [
  { name: '오전', from: 0, to: 720 },
  { name: '오후', from: 720, to: 1080 },
  { name: '저녁', from: 1080, to: 1440 },
]

/** 맞춘 시간만큼 이어서 빈 시각만 보여 준다. */
export function TimeStep({ draft }: { draft: Draft }) {
  const { room, mix, days, asked, askedDay, day, starts, picked, start, go } = draft
  if (!room) return null
  const time = lengthLabel(mix.minutes)
  return (
    <>
      <h1 className={pageTitle}>언제 오시나요?</h1>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 text-body text-soft-foreground"><span>{room.name}, {time}</span><Button type="button" variant="plain" size="none" className={textLink} onClick={() => go({ step: 'mix' }, 'push')}>손잡이 다시 맞추기</Button></p>
      <div className="mt-6 grid gap-10 xl:grid-cols-[1.1fr_1fr] xl:gap-14">
        {days ? <RentCalendar key={room.id} days={days} value={day} onChange={(next) => go({ day: next, at: null })} /> : <Skeleton className="h-[26rem] w-full" />}
        <div aria-live="polite">
          {day ? (
            <>
              <h2 className="flex min-h-11 items-center text-title-md font-semibold">{dayLabel(day)}, 몇 시에 시작할까요?</h2>
              {asked ? null : <p className="text-label text-muted-foreground">가장 가까운 빈 날이에요. 달력에서 바꿀 수 있어요.</p>}
              {picked !== null && start === null ? <p className="text-label text-destructive">{clock(picked)}에는 {time}을 이어서 쓸 수 없어요. 다른 시각을 골라 주세요.</p> : null}
              <div className="mt-4 space-y-6">
                {PARTS.map(({ name, from, to }) => {
                  const list = starts.filter((one) => one >= from && one < to)
                  if (!list.length) return null
                  return (
                    <div key={name} role="group" aria-label={name} className="grid grid-cols-[2.5rem_1fr] gap-3">
                      <p className="pt-3 text-label text-muted-foreground">{name}</p>
                      <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-4">
                        {list.map((one) => {
                          const on = one === start
                          return <Button key={one} type="button" variant="outline" aria-pressed={on} aria-label={`${clock(one)}부터 ${clock(one + mix.minutes)}까지`} onClick={() => go({ day, at: one })} className={cn('num h-12 px-0 text-body font-medium', on ? 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : 'border-border bg-card')}>{clock(one)}</Button>
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
              {start !== null ? <p className="num rise mt-8 border-t border-foreground pt-5 text-[2.5rem] leading-none font-medium tracking-[-0.03em]">{clock(start)} – {clock(start + mix.minutes)}</p> : null}
            </>
          ) : (
            <p className="text-body text-muted-foreground xl:pt-3">
              {askedDay ? `${dayLabel(askedDay.day)}은 ${askedDay.state === 'away' ? `${room.name}에 ${time} 이어서 빈 때가 없어요` : askedDay.state === 'closed' ? '쉬는 날이에요' : `${DAY_NOTE[askedDay.state]}이에요`}. 다른 날을 골라 주세요.` : days ? `${time} 이어서 빈 날이 없어요. 시간 손잡이를 내려 보세요.` : ''}
            </p>
          )}
        </div>
      </div>
    </>
  )
}
