import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/studio'
import { addDays, occupiedSpan } from '@/lib/booking'
import { DAY_NOTE, fitTo, questionSchema, quote, rentDays, rentStarts, roomSchema, sheetOf, studioSchema, type RentPick, type Room } from '@/lib/studio'
import { sampleBooking, sampleCalendar, sampleStudioApi, sampleData } from '@/lib/sample-studio'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { studio, rooms, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openings = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(studioSchema.safeParse(studio).error).toBeUndefined()
    for (const { slug, ...room } of rooms) expect(roomSchema.safeParse(room).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('사진은 자리의 비율에 맞는다', () => {
    const near = (image: { width: number; height: number }, ratio: number, name: string) => expect(image.width / image.height, name).toBeCloseTo(ratio, 2)
    for (const { slug, photos } of rooms) for (const image of photos) near(image, 3 / 2, slug)
    for (const { name, image } of studio.gear) near(image, 1, name)
    for (const { name, image } of studio.scenes) near(image, 4 / 5, name)
  })
  it('모든 예약은 밤 12시 전에 끝난다', () => {
    for (const hour of [...studio.hours.week, ...rooms.flatMap(({ week }) => week)]) expect(hour.closesAt).toBeLessThan(1440)
  })
  it('파일을 보내는 날과 지우는 날, 노래의 허락을 적는다', () => {
    expect(studio.channels.edit.every(({ days }) => days >= 1)).toBe(true)
    expect(studio.channels.keep.every(({ days }) => days >= 1)).toBe(true)
    expect(studio.files.rights).toContain('허락')
  })
  it('손님 화면에 견본이라는 꼬리표를 붙이지 않는다', () => {
    expect(JSON.stringify([studio, rooms, questions])).not.toContain('견본')
  })
  it('다녀간 곳, 건수, 후기를 지어내지 않는다', () => {
    expect(JSON.stringify([studio, rooms]).match(/후기|별점|할인|이벤트|무료|최고|최초|유일|1위|보장|\d+건|누적|브랜드가/g)).toBeNull()
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날과 마감인 날, 쉬는 날이 함께 있다', async () => {
    const { rooms: views } = await sampleStudioApi.find()
    for (const now of openings) {
      const states = rentDays(studio, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.rooms))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.rooms[id].find(({ day }) => day === sheet.day))
  })
})

describe('달력은 무엇을 골라도 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 쉬는 날은 첫 화면과 같고, 가능한 날에는 고를 시각이 반드시 있다', async () => {
    const { rooms: views } = await sampleStudioApi.find()
    const picks: RentPick[] = [{ room: null, minutes: null }, ...views.flatMap((room) => [60, 120, 300].map((minutes) => ({ room, minutes })))]
    for (const now of openings.slice(0, 12)) {
      const calendar = sampleCalendar(now)
      const home = rentDays(studio, views, calendar)
      for (const pick of picks) {
        const page = rentDays(studio, views, calendar, pick)
        expect(page.map(({ day }) => day)).toEqual(home.map(({ day }) => day))
        page.forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          const able = (pick.room ? [pick.room] : views).some((room) => rentStarts(studio, room, calendar, day, pick.minutes).length > 0)
          expect(able, `${day} ${state}`).toBe(state === 'open')
        })
      }
    }
  })
  it('화면은 모두 rentDays 와 readDesk 로만 상태를 정한다', () => {
    const read = (file: string) => readFileSync(`src/services/app/${file}`, 'utf8')
    for (const file of ['page/reserve/use-draft.ts']) expect(read(file), file).toContain('rentDays(studio, rooms, calendar')
    for (const file of ['page/home/console.tsx', 'page/reserve/use-draft.ts', '_components/rent-calendar.tsx', '_components/console/room-window.tsx', 'page/reserve/time-step.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'/)
  })
})

describe('견본 예약', () => {
  const answers = Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]]))
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 준비와 정리 시간까지 찬다', async () => {
    const { studio: info, rooms: views } = await sampleStudioApi.find()
    const room = views[0]
    const calendar = await sampleBooking.calendar()
    const { day } = rentDays(info, views, calendar, { room, minutes: 120 }).slice(1).find(({ state }) => state === 'open')!
    const mix = fitTo(room as Room, info.presets[1].mix)
    const [start] = rentStarts(info, room, calendar, day, mix.minutes)
    const { total } = quote(info, room, { day, mix })
    const input = { roomId: room.id, day, start, mix, total, name: '김결', phone: '01000000000', memo: '', answers, agreed: true as const }
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ roomName: room.name, status: 'requested', phone: '010-0000-0000', minutes: mix.minutes, people: mix.people, total })
    expect(made.answers.map(({ label }) => label)).toEqual(['마이크', '카메라', '엔지니어', '편집', '파일 보내는 날', '파일 보관', '무엇을 녹음하세요?'])
    await expect(sampleBooking.create(input)).rejects.toThrow('방금 찬')
    const sheet = sheetOf(await sampleBooking.calendar(), room, day)!
    const [from, to] = occupiedSpan(start, mix.minutes, info.booking)
    expect(sheet.busy.some(([a, b]) => a <= from && to <= b)).toBe(true)
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('최소보다 짧은 시간, 넘치는 인원, 바뀐 총액, 동의하지 않은 신청을 받지 않는다', async () => {
    const [room] = rooms
    const { rooms: views } = await sampleStudioApi.find()
    const calendar = await sampleBooking.calendar()
    const { day } = rentDays(studio, views, calendar, { room: views[0], minutes: null }).slice(1).find(({ state }) => state === 'open')!
    const [start] = rentStarts(studio, views[0], calendar, day, null)
    const mix = { ...fitTo(views[0], studio.presets[0].mix), minutes: room.minMinutes }
    const input = { roomId: room.slug, day, start, mix, total: 1, name: '김결', phone: '01000000000', memo: '', answers, agreed: true as const }
    await expect(sampleBooking.create({ ...input, mix: { ...mix, minutes: 10 } })).rejects.toThrow('부터 쓸 수')
    await expect(sampleBooking.create({ ...input, mix: { ...mix, people: room.maxPeople + 1 } })).rejects.toThrow('명까지')
    await expect(sampleBooking.create({ ...input, mix: { ...mix, mics: room.maxMics + 1 } })).rejects.toThrow('마이크')
    await expect(sampleBooking.create(input)).rejects.toThrow('요금이 바뀌었어요')
    await expect(sampleBooking.create({ ...input, day: addDays(day, 200) })).rejects.toThrow('아직 예약을')
    await expect(sampleBooking.create({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleStudioApi.find()
    await sampleBooking.calendar()
    expect(fetch).not.toHaveBeenCalled()
  })
})
