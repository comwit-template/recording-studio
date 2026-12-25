'use client'

import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { QuoteLines } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 연결하기 전에만 신청 단추 곁에 나온다. 다른 화면에는 견본이라는 말을 적지 않는다. */
export function SampleNote({ className }: { className?: string }) {
  return sampleSite ? <p className={cn('text-label text-pretty text-muted-foreground', className)}>견본 사이트라 신청해도 실제로 접수되지 않아요.</p> : null
}

/** 넓은 화면의 옆칸. 손잡이를 옮길 때마다 총액이 바뀐다. */
export function Summary(props: BarProps) {
  const { room, day, start, mix, price } = props.draft
  return (
    <aside aria-label="고른 예약" className="hidden self-start lg:sticky lg:top-28 lg:block">
      <p className="text-title-lg font-semibold">{room?.name ?? '맞는 방이 없어요'}</p>
      <p className="mt-1.5 text-body text-soft-foreground">{props.step === 'mix' || !day ? lengthLabel(mix.minutes) : dayLabel(day)}{start === null ? null : <span className="num block">{clock(start)} – {clock(start + mix.minutes)}</span>}</p>
      {price ? <QuoteLines {...price} className="mt-6" /> : null}
      <div className="mt-6"><NextButton {...props} /></div>
      {props.step === 'confirm' ? <SampleNote className="mt-3" /> : null}
    </aside>
  )
}
