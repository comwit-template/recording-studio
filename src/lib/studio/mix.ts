import { lengthLabel } from '@/lib/booking'
import { quote, stepOf } from './price'
import type { Booking, Mix, Room, Step, Studio } from './types'

/**
 * 손잡이의 규칙. 손잡이마다 멈추는 칸, 그 값으로 들어갈 수 있는 방, 맞는 방이 없을 때 내릴 손잡이를 정한다.
 * 첫 화면, 예약, 견본, 서버가 모두 이 파일로 판단한다.
 */
export type ChannelKey = keyof Mix
/** 손잡이가 멈추는 한 칸. tick 은 눈금, text 는 화면 낭독기와 손잡이 아래의 말 */
export type Stop = { value: string | number; tick: string; text: string }
export type Channel = { key: ChannelKey; label: string; tone: 'orange' | 'teal' | 'grey'; stops: Stop[] }

const range = (from: number, to: number, step = 1) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step)
const count = (values: number[], unit: string): Stop[] => values.map((value) => ({ value, tick: String(value), text: value ? `${value}${unit}` : '없음' }))
const named = (steps: Step[]): Stop[] => steps.map(({ id, name }) => ({ value: id, tick: name, text: name }))
const top = (rooms: Room[], key: 'maxPeople' | 'maxMinutes' | 'maxMics' | 'maxCameras') => Math.max(...rooms.map((room) => room[key]))

/** 왼쪽부터 놓는 손잡이. 끝은 가장 큰 방이 받을 수 있는 만큼이다. */
export function channelsOf({ channels, booking }: Studio, rooms: Room[]): Channel[] {
  const shortest = Math.min(...rooms.map(({ minMinutes }) => minMinutes))
  return [
    { key: 'people', label: '사람', tone: 'orange', stops: count(range(1, top(rooms, 'maxPeople')), '명') },
    { key: 'minutes', label: '시간', tone: 'orange', stops: range(shortest, top(rooms, 'maxMinutes'), booking.unit).map((value) => ({ value, tick: value % 60 ? `${Math.floor(value / 60)}.5` : String(value / 60), text: lengthLabel(value) })) },
    { key: 'mics', label: '마이크', tone: 'teal', stops: count(range(1, top(rooms, 'maxMics')), '대') },
    { key: 'cameras', label: '카메라', tone: 'teal', stops: count(range(0, top(rooms, 'maxCameras')), '대') },
    { key: 'engineer', label: '엔지니어', tone: 'grey', stops: named(channels.engineer) },
    { key: 'edit', label: '편집', tone: 'grey', stops: named(channels.edit) },
    { key: 'keep', label: '보관', tone: 'grey', stops: named(channels.keep) },
  ]
}

/** 지금 칸. 숫자 손잡이는 넘지 않는 가장 가까운 칸, 없는 이름은 맨 아래 칸 */
export function stopAt({ stops }: Channel, value: string | number): number {
  if (typeof value === 'string') return Math.max(0, stops.findIndex((stop) => stop.value === value))
  return Math.max(0, stops.findLastIndex((stop) => Number(stop.value) <= value))
}
/** 손잡이의 끝을 벗어나거나 없어진 칸을 가리키는 값을 지금 있는 칸으로 옮긴다. */
export const settle = (channels: Channel[], mix: Mix): Mix =>
  Object.fromEntries(channels.map((channel) => [channel.key, channel.stops[stopAt(channel, mix[channel.key])].value])) as Mix

/** 이 방에 들어갈 수 없는 까닭. 들어갈 수 있으면 null */
export function roomProblem(room: Room, mix: Mix): string | null {
  if (mix.people > room.maxPeople) return `${room.maxPeople}명까지`
  if (mix.mics > room.maxMics) return `마이크 ${room.maxMics}대까지`
  if (mix.cameras > room.maxCameras) return room.maxCameras ? `카메라 ${room.maxCameras}대까지` : '카메라 없이'
  if (mix.minutes < room.minMinutes) return `${lengthLabel(room.minMinutes)}부터`
  if (mix.minutes > room.maxMinutes) return `${lengthLabel(room.maxMinutes)}까지`
  return null
}

/** 고른 방에 들어갈 수 있으면 그 방을, 아니면 들어갈 수 있는 방 가운데 가장 싼 방을 켠다. */
export function pickRoom(studio: Studio, rooms: Room[], mix: Mix, wanted: string | null): Room | null {
  const fit = rooms.filter((room) => !roomProblem(room, mix))
  const price = (room: Room) => quote(studio, room, { day: null, mix }).total
  return fit.find(({ id, slug }) => id === wanted || slug === wanted) ?? fit.toSorted((a, b) => price(a) - price(b))[0] ?? null
}

/** 이 방에 들어가게 넘친 손잡이만 내린다. */
export const fitTo = (room: Room, mix: Mix): Mix => ({
  ...mix,
  people: Math.min(mix.people, room.maxPeople),
  mics: Math.min(mix.mics, room.maxMics),
  cameras: Math.min(mix.cameras, room.maxCameras),
  minutes: Math.min(room.maxMinutes, Math.max(room.minMinutes, mix.minutes)),
})

export type Fix = { room: Room; mix: Mix; keys: ChannelKey[] }
/** 맞는 방이 없을 때 가장 적게 움직여 들어갈 수 있는 방과 그때의 손잡이. 옮길 손잡이 수가 같으면 옮긴 칸이 적은 방 */
export function nearestFix(rooms: Room[], channels: Channel[], mix: Mix): Fix {
  const fixes = rooms.map((room) => {
    const next = fitTo(room, mix)
    const moved = channels.filter(({ key }) => next[key] !== mix[key])
    const far = moved.reduce((sum, channel) => sum + Math.abs(stopAt(channel, next[channel.key]) - stopAt(channel, mix[channel.key])), 0)
    return { room, mix: next, keys: moved.map(({ key }) => key), far }
  })
  const { far: _far, ...fix } = fixes.toSorted((a, b) => a.keys.length - b.keys.length || a.far - b.far)[0]
  return fix
}

/** 받을 수 없는 값이면 까닭을 준다. 서버와 견본이 저장하기 전에 본다. */
export function orderProblem({ channels, booking }: Studio, room: Room, mix: Mix): string | null {
  const wrong = roomProblem(room, mix)
  if (wrong) return `${room.name}은 ${wrong} 쓸 수 있어요. 손잡이를 다시 맞춰 주세요.`
  if ((mix.minutes - room.minMinutes) % booking.unit) return '이용 시간을 다시 골라 주세요.'
  for (const key of ['engineer', 'edit', 'keep'] as const)
    if (!channels[key].some(({ id }) => id === mix[key])) return '그 사이 바뀐 손잡이가 있어요. 화면을 새로 열어 다시 맞춰 주세요.'
  return null
}

/** 총액 손잡이의 눈금. 낮은 값이 잘 보이게 아래쪽을 넓게 쓴다. */
export type MasterScale = { top: number; ticks: { amount: number; at: number }[] }
export function masterScale(studio: Studio, rooms: Room[]): MasterScale {
  const hours = top(rooms, 'maxMinutes') / 60
  const cost = ({ price, per }: Step) => price * (per === 'hour' ? hours : 1)
  const dearest = (steps: Step[]) => steps.toSorted((a, b) => cost(b) - cost(a))[0].id
  const { engineer, edit, keep } = studio.channels
  const totals = rooms.map((room) => {
    const mix: Mix = { people: room.maxPeople, minutes: room.maxMinutes, mics: room.maxMics, cameras: room.maxCameras, engineer: dearest(engineer), edit: dearest(edit), keep: dearest(keep) }
    return Math.max(quote(studio, room, { day: '2023-01-02', mix }).total, quote(studio, room, { day: '2023-01-07', mix }).total)
  })
  const most = Math.max(1, ...totals)
  const nice = [1, 2, 5].flatMap((head) => range(3, 7).map((power) => head * 10 ** power)).sort((a, b) => a - b)
  const ticks: MasterScale['ticks'] = []
  for (const amount of nice) {
    const at = masterAt(most, amount)
    if (amount <= most && at - (ticks.at(-1)?.at ?? 0) >= 0.085) ticks.push({ amount, at })
  }
  return { top: most, ticks }
}
export const masterAt = (most: number, amount: number): number => Math.sqrt(Math.min(1, Math.max(0, amount / most)))

/** 손잡이로 맞춘 것 가운데 사람과 시간을 뺀 나머지. 예약에 그대로 남긴다. */
export const mixRows = ({ channels }: Studio, mix: Mix): Booking['answers'] => [
  { label: '마이크', value: `${mix.mics}대` },
  { label: '카메라', value: mix.cameras ? `${mix.cameras}대` : '없음' },
  { label: '엔지니어', value: stepOf(channels.engineer, mix.engineer).name },
  { label: '편집', value: stepOf(channels.edit, mix.edit).name },
]

/** 주소에 싣는 이름 */
const PARAM: Record<ChannelKey, string> = { people: 'people', minutes: 'len', mics: 'mic', cameras: 'cam', engineer: 'eng', edit: 'edit', keep: 'keep' }
export const mixParams = (mix: Mix): Record<string, string> => Object.fromEntries(Object.entries(PARAM).map(([key, name]) => [name, String(mix[key as ChannelKey])]))
/** 주소는 누구나 고칠 수 있으므로 지금 있는 칸만 받고, 빠진 것은 기본값으로 채운다. */
export function readMix(channels: Channel[], params: Pick<URLSearchParams, 'get'>, base: Mix): Mix {
  const read = channels.map(({ key, stops }) => {
    const value = params.get(PARAM[key])
    const number = typeof stops[0].value === 'number'
    const usable = value !== null && value !== '' && (number ? Number.isFinite(Number(value)) : stops.some((stop) => stop.value === value))
    return [key, usable ? (number ? Number(value) : value) : base[key]]
  })
  return settle(channels, Object.fromEntries(read) as Mix)
}
