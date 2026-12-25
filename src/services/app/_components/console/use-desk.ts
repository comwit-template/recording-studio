'use client'

import { useMemo, useState } from 'react'
import { fitTo, masterScale, mixParams, readDesk, type ChannelKey, type Desk, type Mix, type Preset, type RentCalendar, type Room, type StudioView } from '@/lib/studio'

/** 콘솔이 쓰는 값과 움직임. 첫 화면은 이 화면에, 예약은 주소에 값을 둔다. */
export type DeskControl = {
  desk: Desk
  /** 손으로 고른 방(slug). 고르지 않았으면 null */
  wanted: string | null
  set(key: ChannelKey, value: string | number): void
  apply(preset: Preset): void
  /** 켜진 방을 고른다. 꺼진 방이면 그 방에 맞게 손잡이를 내린다. */
  choose(room: Room): void
  /** 맞는 방이 없을 때 가장 적게 움직여 맞춘다. */
  repair(): void
}

export function controlOf(desk: Desk, wanted: string | null, save: (mix: Mix, wanted: string | null) => void): DeskControl {
  return {
    desk,
    wanted,
    set: (key, value) => save({ ...desk.mix, [key]: value }, wanted),
    apply: ({ mix, room }) => save(mix, room || null),
    choose: (room) => save(fitTo(room, desk.mix), room.slug),
    repair: () => desk.fix && save(desk.fix.mix, desk.fix.room.slug),
  }
}

export function useDesk(view: StudioView, calendar: RentCalendar | null, first: Preset): DeskControl {
  const [{ mix, wanted }, save] = useState<{ mix: Mix; wanted: string | null }>({ mix: first.mix, wanted: first.room || null })
  const desk = useMemo(() => readDesk(view, calendar, mix, wanted), [view, calendar, mix, wanted])
  return controlOf(desk, wanted, (next, room) => save({ mix: next, wanted: room }))
}

export const useScale = ({ studio, rooms }: StudioView) => useMemo(() => masterScale(studio, rooms), [studio, rooms])

/** 맞춘 그대로 예약으로 넘기는 주소. 가장 가까운 빈 시각까지 싣는다. */
export function reserveHref({ mix, room, opening }: Desk): string {
  const query = new URLSearchParams(mixParams(mix))
  if (room) query.set('room', room.slug)
  if (opening) query.set('day', opening.day)
  query.set('step', 'time')
  return `/reserve?${query}`
}
