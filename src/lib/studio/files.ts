import { addDays, dayLabel, type Day } from '@/lib/booking'
import { stepOf } from './price'
import type { Booking, Mix, Studio } from './types'

/** 녹음 파일의 날짜. 보관은 보낸 날부터 센다. 편집이 늦어져도 내려받을 날이 줄지 않는다. */
export type FileDays = { record: Day; send: Day; until: Day; erase: Day }

export function fileDays({ channels }: Studio, mix: Pick<Mix, 'edit' | 'keep'>, record: Day): FileDays {
  const send = addDays(record, stepOf(channels.edit, mix.edit).days)
  const until = addDays(send, stepOf(channels.keep, mix.keep).days)
  return { record, send, until, erase: addDays(until, 1) }
}

/** 예약에 남기는 파일의 날짜. 보관 기간을 나중에 바꿔도 약속한 날은 그대로다. */
export function fileRows(studio: Studio, mix: Pick<Mix, 'edit' | 'keep'>, record: Day): Booking['answers'] {
  const { send, until, erase } = fileDays(studio, mix, record)
  return [
    { label: '파일 보내는 날', value: dayLabel(send) },
    { label: '파일 보관', value: `${dayLabel(until)}까지, ${dayLabel(erase)}에 지워요` },
  ]
}
