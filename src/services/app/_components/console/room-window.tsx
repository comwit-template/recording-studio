'use client'

import { addDays, clock, shortDay, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import type { Opening, RentCalendar, RoomLight } from '@/lib/studio'
import { cn } from '@/lib/utils'
import type { DeskControl } from './use-desk'

/** 오늘, 내일, 12.28 */
const near = (day: Day, today: Day) => (day === today ? '오늘' : day === addDays(today, 1) ? '내일' : shortDay(day))
export const openingText = (opening: Opening | null, calendar: RentCalendar | null) => {
  if (!opening || !calendar) return null
  const day = near(opening.day, calendar.now.day)
  return `${/^\d/.test(day) ? `${day} ${WEEKDAYS[weekday(opening.day)]}요일` : day} ${clock(opening.start)}부터`
}

/** 콘솔 위쪽의 창. 지금 맞춘 값으로 녹음실별 가장 빠른 예약 시간만 켜지고, 그만큼 빈 가장 가까운 시각이 나온다. */
export function RoomWindow({ control, calendar, className, style }: { control: DeskControl; calendar: RentCalendar | null; className?: string; style?: React.CSSProperties }) {
  const { lights, room: chosen } = control.desk
  return (
    <div role="group" aria-label="녹음실별 가장 빠른 예약 시간" style={style} className={cn('desk-window flex items-stretch rounded-[0.5em] text-[#f4efe4]', className)}>
      {lights.map((light) => <RoomLamp key={light.room.id} light={light} on={light.room.id === chosen?.id} calendar={calendar} onChoose={() => control.choose(light.room)} />)}
    </div>
  )
}

function RoomLamp({ light: { room, problem, opening }, on, calendar, onChoose }: { light: RoomLight; on: boolean; calendar: RentCalendar | null; onChoose(): void }) {
  const lit = !problem
  const note = problem ?? openingText(opening, calendar) ?? (calendar ? '예약 마감' : '\u00a0')
  return (
    <Button
      type="button"
      variant="plain"
      size="none"
      aria-pressed={on}
      aria-label={lit ? `${room.name}, ${opening ? `가장 빠른 예약 ${note}` : note.trim() || '시간 확인 중'}` : `${room.name}, ${problem}. 선택하면 이 방에 맞게 조건을 조정합니다`}
      data-lit={lit}
      onClick={onChoose}
      className="group/lamp relative min-w-0 flex-1 flex-col items-start justify-center gap-[0.35em] rounded-[0.4em] px-[1em] text-left max-desk:px-[0.65em] active:scale-100 focus-visible:ring-lamp focus-visible:ring-offset-0"
    >
      <span className="flex max-w-full items-center gap-[0.55em]">
        <span aria-hidden="true" className={cn('size-[0.6em] shrink-0 rounded-full transition-all duration-300', lit ? 'bg-lamp shadow-[0_0_0.9em_0.15em_var(--cap-orange)]' : 'bg-[#4a473f]')} />
        <span className={cn('truncate text-[1.25em] leading-tight font-medium transition-colors duration-300', lit ? '' : 'text-[#98948a]')}>{room.name}</span>
      </span>
      <span className="text-[1em] leading-tight text-[#c7c2b7]">{lit ? '가장 빠른 예약' : '이용 조건'}</span>
      <span className={cn('num flex max-w-full items-baseline gap-[0.35em] leading-none whitespace-nowrap transition-colors duration-300', lit ? 'text-lamp' : 'text-[#98948a]')}>
        {lit && opening && calendar ? (
          <><span className="text-[1.05em]">{near(opening.day, calendar.now.day)}</span><span className="text-[2.5em] font-medium max-desk:text-[1.85em] tracking-[-0.02em]">{clock(opening.start)}</span></>
        ) : <span className="truncate text-[1.45em] leading-[1.72] max-desk:text-[1.1em] max-desk:leading-[1.86]">{note}</span>}
      </span>
      <span aria-hidden="true" className={cn('absolute inset-x-[1.2em] bottom-[0.32em] h-[0.16em] origin-left rounded-full bg-orange transition-transform duration-500', on ? 'scale-x-100' : 'scale-x-0')} />
    </Button>
  )
}
