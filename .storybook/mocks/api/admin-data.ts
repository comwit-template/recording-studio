import { addDays, daysFrom, joinSlots, kstNow, occupiedSpan, weekday, workSpans, type Day, type Minute } from '../../../src/lib/booking'
import { fileRows, fitTo, mixRows, quote, weekRates, type BookingStatus, type Room } from '../../../src/lib/studio'
import { sampleData, sampleRents } from '../../../src/lib/sample-studio'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminSheet } from '../../../src/services/admin/api/calendar'
import type { AdminStudioAPI } from '../../../src/services/admin/api/studio'
import type { AdminRoom } from '../../../src/services/admin/api/room'

type StudioContent = Awaited<ReturnType<AdminStudioAPI['find']>>
type Block = { id: string; roomId: string; day: Day; from: Minute; to: Minute; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
const MEMOS = ['원고를 화면에 띄울 노트북을 가져가요.', '', '', '통기타 한 대를 들고 가요.', '', '']
const KINDS = ['팟캐스트', '오디오북', '노래', '그 밖']

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 시각과 값은 손님 화면과 같은 규칙으로 정한다. */
function make() {
  const now = kstNow()
  const rooms: AdminRoom[] = sampleData.rooms.map(({ slug, ...room }) => ({ ...structuredClone(room), id: slug, slug }))
  const { studio: info } = sampleData
  const { hours, booking, presets } = info
  const bookings: AdminBooking[] = []
  rooms.forEach((room, index) => {
    for (const day of daysFrom(addDays(now.day, -10), addDays(now.day, 45)))
      for (const { start, minutes } of sampleRents(hours, booking, index, day, workSpans(hours, weekRates(room), day))) {
        const count = bookings.length
        const passed = day < now.day || (day === now.day && start + minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        const mix = { ...fitTo(room as Room, presets[count % presets.length].mix), minutes }
        bookings.push({
          id: `b${count}`, code: `P${String(count % 90 + 10)}K-LTU${2 + (count % 8)}`, roomId: room.id, roomName: room.name,
          day, start, minutes, people: mix.people, ...quote(info, room as Room, { day, mix }),
          name: NAMES[count % NAMES.length], phone: '010-0000-0000', memo: MEMOS[count % MEMOS.length],
          answers: [...mixRows(info, mix), ...fileRows(info, mix, day), { label: '무엇을 녹음하세요?', value: KINDS[count % KINDS.length] }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  })
  const studio: StudioContent = structuredClone({ studio: sampleData.studio, questions: sampleData.questions })
  return { now, rooms, blocks: [] as Block[], bookings, studio }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function sheetOf(room: AdminRoom, day: Day): AdminSheet {
  const { hours, booking } = data.studio.studio
  const rents = data.bookings
    .filter((item) => item.roomId === room.id && item.day === day && item.status !== 'cancelled')
    .map(({ id, start, minutes, name, status, people }) => {
      const [from, to] = occupiedSpan(start, minutes, booking)
      return { id, from, to, start, end: start + minutes, name, status, people }
    })
  const blocks = data.blocks.filter((item) => item.roomId === room.id && item.day === day).map(({ id, from, to, reason }) => ({ id, from, to, reason }))
  const slots = [...rents, ...blocks].flatMap(({ from, to }) => Array.from({ length: (to - from) / 10 }, (_, index) => from + index * 10))
  return { day, windows: workSpans(hours, weekRates(room), day), busy: joinSlots(slots), rents, blocks }
}
