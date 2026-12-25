import { dayState, startsOn, WEEKDAYS, type Day, type DaySheet, type DayState, type Minute, type Rate } from '@/lib/booking'
import { hourPrice } from './price'
import type { Room, RoomInput, RentCalendar, Studio } from './types'

/** 고른 것. 고르지 않았으면 null 이다. */
export type RentPick = { room: Room | null; minutes: number | null }
/** 달력 한 칸. away 는 녹음실은 열지만 고른 방과 시간으로는 빌릴 시각이 없는 날이다. */
export type RentDay = { day: Day; state: DayState | 'away' }

export const DAY_NOTE: Record<RentDay['state'], string> = { open: '가능', full: '마감', closed: '쉼', away: '자리 없음' }

export const sheetOf = (calendar: RentCalendar, room: Room, day: Day): DaySheet | undefined => calendar.rooms[room.id]?.find((sheet) => sheet.day === day)

/**
 * 첫 화면의 이번 주와 예약 달력이 함께 쓰는 하루하루의 상태.
 * 마감과 쉬는 날은 녹음실 전체로만 정하므로 무엇을 골랐든, 어느 화면에서 보든 같은 날은 같은 말이 나온다.
 * 고른 방이나 시간 때문에 받을 수 없는 날은 마감이 아니라 '자리 없음'이다.
 */
export function rentDays(studio: Studio, rooms: Room[], calendar: RentCalendar, pick: RentPick = { room: null, minutes: null }): RentDay[] {
  const days = (calendar.rooms[rooms[0]?.id] ?? []).map(({ day }) => day)
  return days.map((day) => {
    const options = rooms.flatMap((room) => {
      const sheet = sheetOf(calendar, room, day)
      return sheet ? [{ sheet, minutes: room.minMinutes }] : []
    })
    const state = dayState(options, studio.booking, calendar.now)
    return { day, state: state === 'open' && pick.room && !rentStarts(studio, pick.room, calendar, day, pick.minutes).length ? 'away' : state }
  })
}

/** 그 방을 그날 빌릴 수 있는 시작 시각. 시간을 정하지 않았으면 최소 이용 시간으로 본다. */
export function rentStarts(studio: Studio, room: Room, calendar: RentCalendar, day: Day, minutes: number | null): Minute[] {
  const sheet = sheetOf(calendar, room, day)
  return sheet ? startsOn(sheet, minutes ?? room.minMinutes, studio.booking, calendar.now) : []
}

/** 지금부터 가장 가까운 빈 시각. 첫 화면의 창에 켜진다. 받는 기간에 하나도 없으면 null */
export function nextOpening(studio: Studio, room: Room, calendar: RentCalendar, minutes: number): { day: Day; start: Minute } | null {
  for (const { day } of calendar.rooms[room.id] ?? []) {
    const [start] = rentStarts(studio, room, calendar, day, minutes)
    if (start !== undefined) return { day, start }
  }
  return null
}

/** 월 · 화 · 금 처럼 여는 요일. 녹음실이 쉬는 요일은 뺀다. */
export const workDays = (studio: Studio, week: RoomInput['week']): string =>
  [1, 2, 3, 4, 5, 6, 0].filter((day) => week[day].open && studio.hours.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')

/** 요일마다 여는 시간과 그날의 한 시간 요금을 표에 넣는 줄로 바꾼다. */
export const weekRates = (room: Pick<RoomInput, 'week' | 'price' | 'weekendPrice'>): Rate[] =>
  // 2023-01-01 은 일요일이라 날짜가 곧 요일 차례다.
  room.week.map((hour, day) => ({ ...hour, day: String(day), price: hourPrice(room, `2023-01-0${day + 1}`) }))

/** 녹음실이 한 주 가운데 가장 일찍 여는 시각과 가장 늦게 닫는 시각 */
export function openRange({ hours }: Studio): { from: Minute; to: Minute } {
  const open = hours.week.filter((hour) => hour.open)
  if (!open.length) return { from: 540, to: 1260 }
  return { from: Math.min(...open.map(({ opensAt }) => opensAt)), to: Math.max(...open.map(({ closesAt }) => closesAt)) }
}
