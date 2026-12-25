'use client'

import { useSearchParams } from 'next/navigation'
import { clock, isDay, minuteOf, type Day, type Minute } from '@/lib/booking'
import { channelsOf, fitTo, mixParams, quote, readDesk, readMix, rentDays, rentStarts, type RentCalendar, type StudioView } from '@/lib/studio'
import { controlOf } from '@/services/app/_components'

export const STEPS = ['mix', 'time', 'person', 'confirm'] as const
export type Step = (typeof STEPS)[number]
export const STEP_NAMES: Record<Step, string> = { mix: '맞추기', time: '날짜와 시각', person: '예약자', confirm: '확인' }

type Change = { room?: string | null; day?: Day | null; at?: Minute | null; step?: Step } & Partial<Record<string, string | number | null>>

/**
 * 고르는 중인 예약을 주소에 둔다. 첫 화면에서 맞춘 손잡이가 그대로 넘어오고, 뒤로 가기가 앞 단계로 가며, 새로 고쳐도 남는다.
 * 이름과 전화번호 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft(view: StudioView, calendar: RentCalendar | null) {
  const { studio, rooms } = view
  const params = useSearchParams()

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const wanted = rooms.find(({ slug }) => slug === params.get('room'))
  const first = studio.presets.find(({ room }) => wanted && room === wanted.slug) ?? studio.presets[0]
  const mix = readMix(channelsOf(studio, rooms), params, wanted ? fitTo(wanted, first.mix) : first.mix)
  const near = readDesk(view, calendar, mix, wanted?.slug ?? null)
  const { room } = near

  const days = calendar && room ? rentDays(studio, rooms, calendar, { room, minutes: near.mix.minutes }) : null
  const asked = params.get('day')
  const askedDay = asked && isDay(asked) ? (days?.find((item) => item.day === asked) ?? null) : null
  /** 날을 고르지 않고 왔으면 가장 가까운 빈 날을 펼쳐 둔다. */
  const day = askedDay ? (askedDay.state === 'open' ? askedDay.day : null) : (near.opening?.day ?? null)
  const starts = calendar && room && day ? rentStarts(studio, room, calendar, day, near.mix.minutes) : []
  const at = params.get('at')
  const picked = at && /^([01]\d|2[0-3]):[0-5]\d$/.test(at) ? minuteOf(at) : null
  const start = picked !== null && starts.includes(picked) ? picked : null
  const price = room && quote(studio, room, { day, mix: near.mix })
  const desk = { ...near, price }

  const reachable = !room ? 0 : start === null ? 1 : STEPS.length - 1
  const step = STEPS[Math.min(Math.max(0, STEPS.indexOf((params.get('step') ?? 'mix') as Step)), reachable)]

  function go({ at: next, ...change }: Change, how: 'push' | 'replace' = 'replace') {
    const query = new URLSearchParams(window.location.search)
    for (const [key, value] of Object.entries({ ...change, ...(next === undefined ? {} : { at: next === null ? null : clock(next as Minute) }) })) {
      if (value === null || value === undefined) query.delete(key)
      else query.set(key, String(value))
    }
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${query}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  const control = controlOf(desk, wanted?.slug ?? null, (next, slug) => go({ ...mixParams(next), room: slug }))
  return { control, room, mix: near.mix, days, asked, askedDay, day, starts, picked, start, price, step, go }
}
export type Draft = ReturnType<typeof useDraft>
