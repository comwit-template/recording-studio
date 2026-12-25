import type { z } from 'zod'
import type { DaySheet, Now, Minute, Day } from '@/lib/booking'
import type * as schema from './schema'

export type Studio = z.infer<typeof schema.studioSchema>
export type Gear = z.infer<typeof schema.gearSchema>
export type Step = z.infer<typeof schema.stepSchema>
export type Mix = z.infer<typeof schema.mixSchema>
export type Preset = z.infer<typeof schema.presetSchema>
export type RoomInput = z.infer<typeof schema.roomSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 방 */
export type Room = Omit<RoomInput, 'active'> & { id: string; slug: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 방 수가 적어 한 번에 읽는다. */
export type StudioView = { studio: Studio; rooms: Room[]; questions: Question[] }

/** 예약을 받는 날까지 방마다의 하루. 누가 예약했는지는 담지 않는다. */
export type RentCalendar = { now: Now; rooms: Record<string, DaySheet[]> }

/** 값 내역 한 줄. 예약에 그대로 남겨 나중에 요금이 바뀌어도 그때의 값을 보여 준다. */
export type QuoteLine = { label: string; detail: string; amount: number }
export type Quote = { lines: QuoteLine[]; total: number }

export type Booking = {
  id: string
  code: string
  roomId: string
  roomName: string
  day: Day
  start: Minute
  /** 쓰는 시간. 준비와 정리 시간은 넣지 않는다. */
  minutes: number
  people: number
  lines: QuoteLine[]
  total: number
  name: string
  phone: string
  memo: string
  /** 손잡이로 맞춘 것과 파일을 지우는 날, 예약할 때 물은 것의 답 */
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
