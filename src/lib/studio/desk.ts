import type { Day, Minute } from '@/lib/booking'
import { channelsOf, nearestFix, pickRoom, roomProblem, settle, type Channel, type Fix } from './mix'
import { quote } from './price'
import { nextOpening } from './rent'
import type { Mix, Quote, RentCalendar, Room, StudioView } from './types'

export type Opening = { day: Day; start: Minute }
/** 창에 켜지는 방 하나. problem 이 있으면 꺼진다. opening 은 지금 맞춘 시간만큼 빈 가장 가까운 시각 */
export type RoomLight = { room: Room; problem: string | null; opening: Opening | null }
export type Desk = {
  channels: Channel[]
  mix: Mix
  lights: RoomLight[]
  /** 켜진 방 가운데 고른 방. 맞는 방이 없으면 null */
  room: Room | null
  opening: Opening | null
  price: Quote | null
  /** 맞는 방이 없을 때 움직일 손잡이 */
  fix: Fix | null
}

/** 손잡이가 놓인 자리에서 화면에 보일 것을 모두 정한다. 총액은 가장 가까운 빈 날의 요금으로 센다. */
export function readDesk({ studio, rooms }: StudioView, calendar: RentCalendar | null, asked: Mix, wanted: string | null): Desk {
  const channels = channelsOf(studio, rooms)
  const mix = settle(channels, asked)
  const lights = rooms.map((room): RoomLight => {
    const problem = roomProblem(room, mix)
    return { room, problem, opening: calendar && !problem ? nextOpening(studio, room, calendar, mix.minutes) : null }
  })
  const room = pickRoom(studio, rooms, mix, wanted)
  const opening = lights.find((light) => light.room.id === room?.id)?.opening ?? null
  return {
    channels, mix, lights, room, opening,
    price: room && quote(studio, room, { day: opening?.day ?? null, mix }),
    fix: room ? null : nearestFix(rooms, channels, mix),
  }
}
