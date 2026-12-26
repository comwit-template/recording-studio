'use client'

import { sampleSite } from '@/lib/site-mode'
import { clock, shortDay, WEEKDAYS, weekday } from '@/lib/booking'
import { won } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import type { Draft, Step } from './use-draft'

export type BarProps = { step: Step; ready: boolean; busy: boolean; draft: Draft; onNext(): void }

const NEXT: Record<Step, string> = { mix: '날짜·시간 선택', time: '예약자 정보 입력', person: '신청 내용 확인', confirm: sampleSite ? '신청 체험' : '예약 신청' }

/** 맞는 방이 없으면 다음 대신 손잡이를 맞춰 주는 단추가 된다. */
export function NextButton({ step, ready, busy, draft, onNext }: BarProps) {
  if (!draft.room) return <Button type="button" className="h-13 w-full text-body font-semibold" onClick={draft.control.repair}>조건 조정</Button>
  return (
    <Button type="button" className="h-13 w-full bg-orange text-body font-semibold text-foreground hover:bg-[#f47b42]" disabled={!ready || busy} onClick={onNext}>
      {busy ? '처리 중…' : NEXT[step]}
    </Button>
  )
}

/** 휴대폰에서 엄지가 닿는 아래에 고른 것과 총액, 다음 단추를 늘 둔다. */
export function NextBar(props: BarProps) {
  const { room, day, start, mix, price } = props.draft
  const picked = [room?.name, day && props.step !== 'mix' && `${shortDay(day)} ${WEEKDAYS[weekday(day)]}`, start !== null && `${clock(start)}–${clock(start + mix.minutes)}`]
  return (
    <div className="fixed inset-x-0 bottom-0 z-appbar flex items-center gap-4 border-t border-desk-line bg-card px-5 pt-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden">
      <p className="min-w-0 flex-1 leading-snug">
        <span className="num block truncate text-title-md font-semibold">{price ? won(price.total) : '조건 불일치'}</span>
        <span className="block text-caption text-muted-foreground">{props.step === 'time' && start === null ? '시작 시간 선택' : picked.filter(Boolean).join(', ')}</span>
        {props.step === 'confirm' && sampleSite ? <span className="block text-caption">실제 접수·결제 없음</span> : null}
      </p>
      <div className="w-36 shrink-0"><NextButton {...props} /></div>
    </div>
  )
}
