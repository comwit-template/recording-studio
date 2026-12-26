import { describe, expect, it } from 'vitest'
import { fileDays, fileRows, orderProblem, quote, splitQuote, type Mix, type Room } from '@/lib/studio'
import { plain, studioFixture } from './studio-fixture'

const { studio } = studioFixture
const [big, small] = studioFixture.rooms.map((room) => ({ ...room, id: room.slug }) as Room)
const [monday, saturday, sunday] = ['2026-12-28', '2026-12-26', '2026-12-27']
const amounts = (room: Room, change: Partial<Mix> = {}, day: string | null = monday) => {
  const { lines, total } = quote(studio, room, { day, mix: { ...plain, ...change } })
  expect(total).toBe(lines.reduce((sum, { amount }) => sum + amount, 0))
  return [...lines.map(({ amount }) => amount), total]
}

describe('총액', () => {
  it('추가 비용이 없으면 대관료와 총액이 같다', () => {
    expect(splitQuote(quote(studio, big, { day: monday, mix: plain }))).toEqual({ rent: 120000, extras: 0 })
  })
  it('한 시간 요금에 시간을 곱한다', () => {
    expect(amounts(big)).toEqual([120000, 120000])
    expect(amounts(big, { minutes: 300 })).toEqual([300000, 300000])
    // 한 시간이 안 되는 만큼은 나눈다.
    expect(amounts(big, { minutes: 150 })).toEqual([150000, 150000])
    expect(amounts({ ...big, price: 10000 }, { minutes: 130 })).toEqual([21667, 21667])
  })
  it('토요일과 일요일에는 주말 요금을, 날을 고르기 전에는 평일 요금을 쓴다', () => {
    for (const day of [saturday, sunday]) expect(amounts(big, {}, day)).toEqual([160000, 160000])
    expect(amounts(big, {}, null)).toEqual([120000, 120000])
  })
  it('기준을 넘은 사람만 시간마다 더 받는다', () => {
    expect(amounts(big, { people: 4 })).toEqual([120000, 120000])
    expect(amounts(big, { people: 7, minutes: 180 })).toEqual([180000, 45000, 225000])
    // 추가 요금이 없는 방은 줄을 만들지 않는다.
    expect(amounts(small, { people: 4 })).toEqual([60000, 60000])
  })
  it('마이크는 방에 들어 있는 것을 넘은 만큼만, 카메라는 대수만큼 한 번 받는다', () => {
    expect(amounts(big, { mics: 2 })).toEqual([120000, 120000])
    expect(amounts(big, { mics: 5, minutes: 240 })).toEqual([240000, 30000, 270000])
    expect(amounts(small, { mics: 2 })).toEqual([60000, 10000, 70000])
    expect(amounts(big, { cameras: 2, minutes: 240 })).toEqual([240000, 40000, 280000])
  })
  it('엔지니어, 편집, 보관은 고른 칸의 요금을 한 번 또는 시간마다 받는다', () => {
    expect(amounts(big, { engineer: '처음', minutes: 240 })).toEqual([240000, 30000, 270000])
    expect(amounts(big, { engineer: '내내', minutes: 240 })).toEqual([240000, 160000, 400000])
    expect(amounts(big, { edit: '다듬기', minutes: 180 })).toEqual([180000, 75000, 255000])
    expect(amounts(big, { keep: '길게', minutes: 480 })).toEqual([480000, 10000, 490000])
  })
  it('내역에 셈한 값과 까닭이 그대로 보인다', () => {
    const { lines, total } = quote(studio, big, { day: saturday, mix: { people: 6, minutes: 180, mics: 4, cameras: 1, engineer: '내내', edit: '다듬기', keep: '길게' } })
    expect(lines).toEqual([
      { label: '큰방', detail: '80,000원 × 3시간', amount: 240000 },
      { label: '추가 인원 2명', detail: '5,000원 × 2명 × 3시간', amount: 30000 },
      { label: '마이크 추가 2대', detail: '10,000원 × 2대', amount: 20000 },
      { label: '카메라 1대', detail: '20,000원 × 1대', amount: 20000 },
      { label: '엔지니어 내내', detail: '40,000원 × 3시간', amount: 120000 },
      { label: '편집 다듬기', detail: '25,000원 × 3시간', amount: 75000 },
      { label: '보관 길게', detail: '1회', amount: 10000 },
    ])
    expect(total).toBe(515000)
    expect(splitQuote({ lines, total })).toEqual({ rent: 240000, extras: 275000 })
  })
})

it('방이 받을 수 없거나, 시간 단위에 맞지 않거나, 없어진 칸이면 까닭을 말한다', () => {
  const problem = (room: Room, change: Partial<Mix> = {}) => orderProblem(studio, room, { ...plain, ...change })
  expect(problem(big)).toBeNull()
  expect(problem(big, { minutes: 60 })).toContain('2시간부터')
  expect(problem(small, { minutes: 60 })).toBeNull()
  expect(problem(big, { minutes: 150 })).toContain('이용 시간을 다시')
  expect(problem(big, { minutes: 540 })).toContain('8시간까지')
  expect(problem(big, { people: 11 })).toContain('10명까지')
  expect(problem(small, { mics: 3 })).toContain('마이크 2대까지')
  expect(problem(small, { cameras: 1 })).toContain('카메라 없이')
  for (const key of ['engineer', 'edit', 'keep'] as const) expect(problem(big, { [key]: '사라진 칸' }), key).toContain('바뀐 손잡이')
})

describe('파일을 보내고 지우는 날', () => {
  it('보관은 보낸 날부터 세고, 편집이 길면 그만큼 뒤로 간다', () => {
    expect(fileDays(studio, { edit: '원본', keep: '짧게' }, '2026-12-28')).toEqual({ record: '2026-12-28', send: '2026-12-29', until: '2027-01-05', erase: '2027-01-06' })
    expect(fileDays(studio, { edit: '다듬기', keep: '길게' }, '2027-02-26')).toEqual({ record: '2027-02-26', send: '2027-03-01', until: '2027-03-31', erase: '2027-04-01' })
  })
  it('예약에 날짜를 글로 남긴다', () => {
    expect(fileRows(studio, { edit: '원본', keep: '짧게' }, '2026-12-28')).toEqual([
      { label: '파일 발송일', value: '12월 29일 (화)' },
      { label: '파일 보관', value: '1월 5일 (화)까지, 1월 6일 (수) 삭제' },
    ])
  })
})
