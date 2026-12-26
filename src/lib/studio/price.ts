import { lengthLabel, weekday, type Day } from '@/lib/booking'
import type { Mix, Quote, QuoteLine, Room, RoomInput, Step, Studio } from './types'

/**
 * 총액을 계산하는 유일한 곳. 손잡이, 예약, 견본, 서버가 모두 이 함수를 쓴다.
 *
 *   방       = 한 시간 요금(평일·주말) × 시간
 *   사람     = 기준을 넘은 사람 × 추가 요금 × 시간
 *   마이크   = 방에 들어 있는 것을 넘은 대수 × 한 대 요금
 *   카메라   = 대수 × 한 대 요금
 *   엔지니어, 편집, 보관 = 고른 칸의 요금 (시간마다면 × 시간)
 */
export type Order = { day: Day | null; mix: Mix }

export const won = (amount: number): string => `${amount.toLocaleString('ko-KR')}원`
const isWeekend = (day: Day): boolean => [0, 6].includes(weekday(day))
/** 그날의 한 시간 요금. 날을 아직 고르지 않았으면 평일 요금 */
export const hourPrice = (room: Pick<RoomInput, 'price' | 'weekendPrice'>, day: Day | null): number =>
  day && isWeekend(day) ? room.weekendPrice : room.price

/** 30분처럼 한 시간이 안 되는 만큼은 시간에 맞춰 나누고 원 단위로 반올림한다. */
const forHours = (price: number, minutes: number) => Math.round((price * minutes) / 60)

/** 고른 칸. 없는 이름이면 맨 아래 칸 */
export const stepOf = (steps: Step[], id: string): Step => steps.find((step) => step.id === id) ?? steps[0]

export function quote(studio: Studio, room: Room, { day, mix }: Order): Quote {
  const { mic, camera, engineer, edit, keep } = studio.channels
  const hourly = hourPrice(room, day)
  const time = lengthLabel(mix.minutes)
  const lines: QuoteLine[] = [{ label: room.name, detail: `${won(hourly)} × ${time}`, amount: forHours(hourly, mix.minutes) }]
  const over = Math.max(0, mix.people - room.basePeople)
  if (over && room.extraPrice) lines.push({ label: `추가 인원 ${over}명`, detail: `${won(room.extraPrice)} × ${over}명 × ${time}`, amount: forHours(room.extraPrice * over, mix.minutes) })
  const mics = Math.max(0, mix.mics - room.includedMics)
  if (mics && mic.price) lines.push({ label: `마이크 추가 ${mics}대`, detail: `${won(mic.price)} × ${mics}대`, amount: mic.price * mics })
  if (mix.cameras && camera.price) lines.push({ label: `카메라 ${mix.cameras}대`, detail: `${won(camera.price)} × ${mix.cameras}대`, amount: camera.price * mix.cameras })
  const picked = [['엔지니어', stepOf(engineer, mix.engineer)], ['편집', stepOf(edit, mix.edit)], ['보관', stepOf(keep, mix.keep)]] as const
  for (const [label, { name, price, per }] of picked) {
    if (!price) continue
    const byHour = per === 'hour'
    lines.push({ label: `${label} ${name}`, detail: byHour ? `${won(price)} × ${time}` : '1회', amount: byHour ? forHours(price, mix.minutes) : price })
  }
  return { lines, total: lines.reduce((sum, { amount }) => sum + amount, 0) }
}

/** 첫 항목은 기본 대관료, 나머지는 인원·장비·서비스 추가 요금이다. */
export function splitQuote({ lines, total }: Quote) {
  const rent = lines[0].amount
  return { rent, extras: total - rent }
}
