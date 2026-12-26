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
      <h1 className={pageTitle}>날짜·시간 선택</h1>
      <p className="mt-3 flex flex-wrap items-center gap-x-4 text-body text-soft-foreground"><span>{room.name}, {time}</span><Button type="button" variant="plain" size="none" className={textLink} onClick={() => go({ step: 'mix' }, 'push')}>녹음실·옵션 변경</Button></p>
      <div className="mt-6 grid gap-10 xl:grid-cols-[1.1fr_1fr] xl:gap-14">
        {days ? <RentCalendar key={room.id} days={days} value={day} onChange={(next) => go({ day: next, at: null })} /> : <Skeleton className="h-[26rem] w-full" />}
        <div aria-live="polite">
          {day ? (
            <>
              <h2 className="flex min-h-11 items-center text-title-md font-semibold">{dayLabel(day)} 시작 시간</h2>
              {asked ? null : <p className="text-label text-muted-foreground">예약 가능한 가장 빠른 날짜입니다.</p>}
              {picked !== null && start === null ? <p className="text-label text-destructive">{clock(picked)}부터 {time} 연속 이용은 어렵습니다. 다른 시작 시간을 선택해 주세요.</p> : null}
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
              {askedDay ? `${dayLabel(askedDay.day)} · ${askedDay.state === 'away' ? `${room.name} ${time} 연속 이용 불가` : askedDay.state === 'closed' ? '휴무' : DAY_NOTE[askedDay.state]}. 다른 날짜를 선택해 주세요.` : days ? `${time} 연속 이용 가능한 날짜가 없습니다. 이용 시간을 줄이거나 다른 방을 선택해 주세요.` : ''}
            </p>
          )}
        </div>
      </div>
    </>
  )
}
