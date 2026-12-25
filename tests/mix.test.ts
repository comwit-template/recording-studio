import { describe, expect, it } from 'vitest'
import { sampleCalendar, sampleData } from '@/lib/sample-studio'
import {
  channelsOf, fitTo, masterAt, masterScale, mixParams, nearestFix, orderProblem, pickRoom, quote, readDesk, readMix, rentStarts, roomProblem, settle, stopAt, type Mix, type Room,
} from '@/lib/studio'
import { plain, studioFixture } from './studio-fixture'

const { studio } = studioFixture
const withId = (list: typeof studioFixture.rooms) => list.map((room) => ({ ...room, id: `id-${room.slug}` }) as Room)
const rooms = withId(studioFixture.rooms)
const [big, small] = rooms
const channels = channelsOf(studio, rooms)
const mix = (change: Partial<Mix> = {}): Mix => ({ ...plain, ...change })

describe('손잡이', () => {
  it('왼쪽부터 사람, 시간, 마이크, 카메라, 엔지니어, 편집, 보관이고 끝은 가장 큰 방을 따른다', () => {
    expect(channels.map(({ label }) => label)).toEqual(['사람', '시간', '마이크', '카메라', '엔지니어', '편집', '보관'])
    expect(channels.map(({ stops }) => [stops[0].text, stops.at(-1)!.text])).toEqual([['1명', '10명'], ['1시간', '8시간'], ['1대', '6대'], ['없음', '2대'], ['없음', '내내'], ['원본', '다듬기'], ['짧게', '길게']])
  })
  it('끝을 벗어난 값과 없어진 칸은 지금 있는 칸으로 옮긴다', () => {
    expect(settle(channels, mix({ people: 99, minutes: 90, cameras: 9, engineer: '옛 칸' }))).toEqual(mix({ people: 10, minutes: 60, cameras: 2 }))
    expect(stopAt(channels[1], 180)).toBe(2)
  })
  it('주소에 실은 그대로 읽고, 고친 주소는 있는 칸만 받는다', () => {
    const picked = mix({ people: 6, minutes: 180, mics: 4, cameras: 1, engineer: '내내', edit: '다듬기', keep: '길게' })
    expect(readMix(channels, new URLSearchParams(mixParams(picked)), plain)).toEqual(picked)
    expect(readMix(channels, new URLSearchParams('people=-3&len=abc&mic=&cam=99&eng=없는칸'), mix({ minutes: 240 }))).toEqual(mix({ minutes: 240, cameras: 2 }))
  })
})

describe('불이 켜지는 방', () => {
  it('들어갈 수 없는 까닭을 짧게 말한다', () => {
    expect(rooms.map((room) => roomProblem(room, mix()))).toEqual([null, null])
    expect(roomProblem(small, mix({ people: 5 }))).toBe('4명까지')
    expect(roomProblem(small, mix({ mics: 3 }))).toBe('마이크 2대까지')
    expect(roomProblem(small, mix({ cameras: 1 }))).toBe('카메라 없이')
    expect(roomProblem(big, mix({ minutes: 60 }))).toBe('2시간부터')
  })
  it('고른 방이 켜져 있으면 그 방을, 꺼지면 가장 싼 방을 쓴다', () => {
    expect(pickRoom(studio, rooms, mix(), null)).toBe(small)
    expect(pickRoom(studio, rooms, mix(), 'big')).toBe(big)
    expect(pickRoom(studio, rooms, mix({ cameras: 1 }), 'small')).toBe(big)
    expect(pickRoom(studio, rooms, mix({ minutes: 60, cameras: 1 }), null)).toBeNull()
  })
  it('꺼진 방을 고르면 넘친 손잡이만 내린다', () => {
    expect(fitTo(small, mix({ people: 6, mics: 1, cameras: 2, engineer: '내내' }))).toEqual(mix({ people: 4, engineer: '내내' }))
    expect(roomProblem(big, fitTo(big, mix({ minutes: 60 })))).toBeNull()
  })
  it('맞는 방이 없으면 손잡이를 가장 적게 옮기는 길을 찾는다', () => {
    const { room, keys, mix: next } = nearestFix(rooms, channels, mix({ minutes: 60, cameras: 2 }))
    // 큰방은 시간 한 칸, 작은방은 카메라 두 칸을 옮겨야 한다.
    expect([room.slug, keys]).toEqual(['big', ['minutes']])
    expect(roomProblem(room, next)).toBeNull()
  })
})

describe('총액 손잡이', () => {
  it('바닥은 0원, 맨 위는 가장 비싼 조합이고 비쌀수록 늘 더 올라간다', () => {
    const scale = masterScale(studio, rooms)
    const most = mix({ people: 10, minutes: 480, mics: 6, cameras: 2, engineer: '내내', edit: '다듬기', keep: '길게' })
    expect(scale.top).toBe(quote(studio, big, { day: '2026-12-26', mix: most }).total)
    expect([masterAt(scale.top, 0), masterAt(scale.top, scale.top), masterAt(scale.top, scale.top * 2)]).toEqual([0, 1, 1])
    expect(scale.ticks.length).toBeGreaterThan(3)
    for (const [index, { at }] of scale.ticks.entries()) expect(at).toBeGreaterThan(scale.ticks[index - 1]?.at ?? 0)
  })
})

describe('견본의 손잡이를 끝까지 움직여도', () => {
  const view = { studio: sampleData.studio, rooms: sampleData.rooms.map((room) => ({ ...room, id: room.slug }) as Room), questions: [] }
  const all = channelsOf(view.studio, view.rooms)
  const calendar = sampleCalendar(new Date('2026-12-25T06:00:00Z'))
  /** 손잡이마다 처음, 가운데, 끝을 모두 섞는다. */
  const every = all.reduce<Partial<Mix>[]>((made, { key, stops }) => made.flatMap((one) => [...new Set([0, stops.length >> 1, stops.length - 1])].map((stop) => ({ ...one, [key]: stops[stop].value }))), [{}]) as Mix[]
  it('켜진 방은 모두 그대로 예약할 수 있고, 켜진 방이 없으면 맞춰 주는 길이 있다', () => {
    expect(every.length).toBeGreaterThan(1000)
    for (const one of every) {
      const { room, lights, price, fix, opening } = readDesk(view, calendar, one, null)
      const label = JSON.stringify(one)
      expect(lights.some(({ problem }) => !problem), label).toBe(room !== null)
      if (room) {
        expect(orderProblem(view.studio, room, one), label).toBeNull()
        expect(price!.total).toBe(quote(view.studio, room, { day: opening!.day, mix: one }).total)
        expect(rentStarts(view.studio, room, calendar, opening!.day, one.minutes)).toContain(opening!.start)
      } else expect(roomProblem(fix!.room, fix!.mix), label).toBeNull()
    }
  })
  it('한 번에 맞추는 단추는 모두 적어 둔 방에 불을 켠다', () => {
    for (const { name, room, mix: set } of view.studio.presets) {
      expect(settle(all, set), name).toEqual(set)
      expect(readDesk(view, calendar, set, room).room?.slug, name).toBe(room)
    }
  })
})
