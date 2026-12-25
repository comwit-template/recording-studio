'use client'

import { lengthLabel } from '@/lib/booking'
import { PER, type Mix, type Preset, type Step, type Studio } from '@/lib/studio'
import { AdminSection, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'
import { useAdminRoom } from '@/services/admin/state/room'

type Channels = Studio['channels']
const newId = () => crypto.randomUUID().slice(0, 8)
const LISTS = {
  engineer: { title: '엔지니어', days: null },
  edit: { title: '편집', days: '녹음한 날부터 보낼 때까지' },
  keep: { title: '보관', days: '보낸 날부터 지울 때까지' },
} as const
type ListKey = keyof typeof LISTS

/** 콘솔 손잡이가 정하는 값과 요금. 사람과 시간, 대수의 끝은 방마다 정한 최대를 따른다. */
export function ChannelsSection({ channels, onChange }: { channels: Channels; onChange(change: Partial<Channels>): void }) {
  return (
    <AdminSection title="콘솔 손잡이" description="사람, 시간, 마이크, 카메라의 끝은 방과 요금에서 정한 최대를 따라요. 처음 들어 있는 요금은 견본이니 바꿔 주세요.">
      {(['mic', 'camera'] as const).map((key) => (
        <div key={key} className="grid gap-4 sm:grid-cols-2">
          <NumberInput label={key === 'mic' ? '마이크 한 대 더' : '카메라 한 대'} unit="원" value={channels[key].price} onChange={(price) => onChange({ [key]: { ...channels[key], price } })} />
          <TextInput label="설명" value={channels[key].text} onChange={(text) => onChange({ [key]: { ...channels[key], text } })} />
        </div>
      ))}
      {(Object.keys(LISTS) as ListKey[]).map((key) => {
        const { title, days } = LISTS[key]
        return (
          <div key={key}>
            <p className="mb-1 text-label font-semibold">{title}</p>
            <p className="mb-4 text-body-sm text-muted-foreground">맨 위가 손잡이를 다 내린 칸이에요.</p>
            <RowsEditor rows={channels[key]} noun={`${title} 칸`} blank={(): Step => ({ id: newId(), name: '', text: '', price: 0, per: 'use', days: 0 })} onChange={(rows) => onChange({ [key]: rows })}>
              {(row, change) => (
                <>
                  <TextInput label="눈금 이름" value={row.name} helperText="여섯 자까지" onChange={(name) => change({ name })} />
                  <TextInput label="설명" value={row.text} onChange={(text) => change({ text })} />
                  <NumberInput label="요금" unit="원" value={row.price} onChange={(price) => change({ price })} />
                  <PickChips label="요금 세는 방법" options={Object.values(PER)} value={PER[row.per]} onChange={(label) => change({ per: label === PER.hour ? 'hour' : 'use' })} />
                  {days ? <NumberInput label={days} unit="일" value={row.days} onChange={(count) => change({ days: count })} /> : null}
                </>
              )}
            </RowsEditor>
          </div>
        )
      })}
    </AdminSection>
  )
}

/** 한 번에 맞추는 단추. 누르면 손잡이가 여기 적힌 자리로 움직인다. */
export function PresetsSection({ studio: { presets, channels }, onChange }: { studio: Studio; onChange(presets: Preset[]): void }) {
  const admin = useAdminRoom((state) => ({ rooms: state.rooms.load() }))
  const names = ['가장 싼 방', ...admin.rooms.data.map(({ name }) => name)]
  const first: Mix = { people: 1, minutes: 60, mics: 1, cameras: 0, engineer: channels.engineer[0]?.id ?? '', edit: channels.edit[0]?.id ?? '', keep: channels.keep[0]?.id ?? '' }
  return (
    <AdminSection title="한 번에 맞추는 단추" description="둘째 단추로 맞춘 모습이 첫 화면에 처음 나와요.">
      <RowsEditor rows={presets} noun="단추" blank={(): Preset => ({ id: newId(), name: '', room: '', mix: first })} onChange={onChange}>
        {(row, change) => {
          const set = (next: Partial<Mix>) => change({ mix: { ...row.mix, ...next } })
          const room = admin.rooms.data.find(({ slug }) => slug === row.room)
          return (
            <>
              <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
              <PickChips label="켜는 방" options={names} value={room?.name ?? names[0]} onChange={(name) => change({ room: admin.rooms.data.find((item) => item.name === name)?.slug ?? '' })} />
              <NumberInput label="사람" unit="명" value={row.mix.people} onChange={(people) => set({ people })} />
              <NumberInput label="시간" unit="분" value={row.mix.minutes} helperText={lengthLabel(row.mix.minutes)} onChange={(minutes) => set({ minutes })} />
              <NumberInput label="마이크" unit="대" value={row.mix.mics} onChange={(mics) => set({ mics })} />
              <NumberInput label="카메라" unit="대" value={row.mix.cameras} onChange={(cameras) => set({ cameras })} />
              {(Object.keys(LISTS) as ListKey[]).map((key) => <PickChips key={key} label={LISTS[key].title} options={channels[key].map(({ name }) => name)} value={channels[key].find(({ id }) => id === row.mix[key])?.name ?? ''} onChange={(name) => set({ [key]: channels[key].find((step) => step.name === name)?.id ?? '' })} />)}
            </>
          )
        }}
      </RowsEditor>
    </AdminSection>
  )
}
