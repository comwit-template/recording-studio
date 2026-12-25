'use client'

import type { RentCalendar, StudioView } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { PLAIN } from './desk-map'
import { TallBank, WideBank } from './fader-bank'
import { RoomWindow } from './room-window'
import { useScale, type DeskControl } from './use-desk'

/** 사진 없이 놓는 콘솔. 예약의 첫 단계와 요금 화면이 함께 쓴다. */
export function DeskPanel({ view, control, calendar, className }: { view: StudioView; control: DeskControl; calendar: RentCalendar | null; className?: string }) {
  const scale = useScale(view)
  return (
    <div className={cn('overflow-hidden rounded-card border-desk-line bg-desk max-lg:border-y lg:border', className)}>
      <div className="p-2.5 sm:p-4"><RoomWindow control={control} calendar={calendar} className="h-[5.25rem] text-[0.75rem] max-sm:text-[0.6875rem]" /></div>
      <div className="relative hidden h-[24rem] text-[0.8125rem] desk:block"><WideBank control={control} scale={scale} bank={PLAIN.wide} label /></div>
      <div className="desk:hidden"><TallBank control={control} scale={scale} bank={PLAIN.tall} className="h-[20.5rem] text-[0.75rem]" /></div>
    </div>
  )
}
