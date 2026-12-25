import { sampleData } from '@/lib/sample-studio'
import type { Mix, Step } from '@/lib/studio'

/** 예약 규칙 테스트가 쓰는 녹음실. 견본을 우리 녹음실로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
type RoomItem = (typeof sampleData.rooms)[number]
const room = (slug: string, name: string, change: Partial<RoomItem>, from: number, to: number): RoomItem => ({
  ...sampleData.rooms[0],
  slug,
  name,
  ...change,
  maxMinutes: 480,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
})
const step = (id: string, price: number, per: Step['per'], days: number): Step => ({ id, name: id, text: `${id} 설명`, price, per, days })
export const plain: Mix = { people: 1, minutes: 120, mics: 1, cameras: 0, engineer: '없음', edit: '원본', keep: '짧게' }
/**
 * 날마다 9시부터 18시까지. 큰방은 두 시간부터 종일, 작은방은 한 시간부터 오후에만 연다.
 * 예약 앞에 10분 준비하고 뒤에 20분 정리한다.
 */
export const studioFixture: typeof sampleData = {
  studio: {
    ...sampleData.studio,
    channels: {
      mic: { price: 10000, text: '한 대 더' },
      camera: { price: 20000, text: '한 대' },
      engineer: [step('없음', 0, 'use', 0), step('처음', 30000, 'use', 0), step('내내', 40000, 'hour', 0)],
      edit: [step('원본', 0, 'use', 1), step('다듬기', 25000, 'hour', 3)],
      keep: [step('짧게', 0, 'use', 7), step('길게', 10000, 'use', 30)],
    },
    presets: [{ id: 'one', name: '하나', room: '', mix: plain }],
    scenes: sampleData.studio.scenes.map((scene) => ({ ...scene, preset: '' })),
    hours: { week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18) })), closures: [] },
    booking: { step: 30, unit: 60, before: 10, after: 20, lead: 60, months: 2 },
  },
  rooms: [
    room('big', '큰방', { price: 60000, weekendPrice: 80000, basePeople: 4, maxPeople: 10, extraPrice: 5000, minMinutes: 120, includedMics: 2, maxMics: 6, maxCameras: 2 }, 9, 18),
    room('small', '작은방', { price: 30000, weekendPrice: 30000, basePeople: 2, maxPeople: 4, extraPrice: 0, minMinutes: 60, includedMics: 1, maxMics: 2, maxCameras: 0 }, 14, 18),
  ],
  questions: [
    { id: 'kind', label: '무엇을 녹음하세요?', kind: 'choice', options: ['말', '노래'], required: true },
    { id: 'load', label: '큰 짐', kind: 'text', options: [], required: false },
  ],
}
