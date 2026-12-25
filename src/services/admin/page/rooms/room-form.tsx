'use client'

import { useState } from 'react'
import { Button } from '@/lib/components/ui/button'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { roomSchema, type RoomInput } from '@/lib/studio'
import { fieldErrors } from '@/lib/form-errors'
import { ImageField, NumberInput, RowsEditor, TextInput, WeekEditor } from '@/services/admin/_components'
import { useAdminRoom } from '@/services/admin/state/room'

const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)
const NO_PHOTO = { url: '', width: 1536, height: 1024 }
const title = 'text-title-md font-medium'

export function RoomForm({ id, initial, onClose }: { id: string | null; initial: RoomInput; onClose(): void }) {
  const admin = useAdminRoom((state) => ({ busy: state.busy, actions: state.actions }))
  const [room, setRoom] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<RoomInput>) => {
    setErrors({})
    setRoom((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (room.photos.some(({ url }) => !url)) return setErrors({ photos: '비어 있는 사진 칸을 채우거나 빼 주세요.' })
    const value = { ...room, included: filled(room.included) }
    const found = fieldErrors(roomSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-9 overflow-y-auto px-6 py-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={room.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="한 줄 소개" value={room.line} onChange={(line) => set({ line })} error={errors.line} />
          <div className="sm:col-span-2"><TextInput label="소개" multiline value={room.text} onChange={(text) => set({ text })} error={errors.text} /></div>
        </div>
        <section className="space-y-4">
          <h3 className={title}>요금과 인원</h3>
          <p className="text-body-sm text-muted-foreground">처음 들어 있는 요금과 인원은 견본이에요. 실제 기준으로 바꿔 주세요.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput label="평일 한 시간" unit="원" value={room.price} onChange={(price) => set({ price })} error={errors.price} />
            <NumberInput label="토·일 한 시간" unit="원" value={room.weekendPrice} onChange={(weekendPrice) => set({ weekendPrice })} error={errors.weekendPrice} />
            <NumberInput label="최소 이용 시간" unit="분" value={room.minMinutes} helperText="120이면 두 시간부터 받아요." onChange={(minMinutes) => set({ minMinutes })} error={errors.minMinutes} />
            <NumberInput label="최대 이용 시간" unit="분" value={room.maxMinutes} onChange={(maxMinutes) => set({ maxMinutes })} error={errors.maxMinutes} />
            <NumberInput label="기준 인원" unit="명" value={room.basePeople} helperText="이 인원까지는 돈을 더 받지 않아요." onChange={(basePeople) => set({ basePeople })} error={errors.basePeople} />
            <NumberInput label="최대 인원" unit="명" value={room.maxPeople} onChange={(maxPeople) => set({ maxPeople })} error={errors.maxPeople} />
            <NumberInput label="인원 추가 요금" unit="원" value={room.extraPrice} helperText="기준을 넘은 한 명마다 한 시간에 더 받아요." onChange={(extraPrice) => set({ extraPrice })} error={errors.extraPrice} />
          </div>
        </section>
        <section className="space-y-4">
          <h3 className={title}>들어갈 수 있는 만큼</h3>
          <p className="text-body-sm text-muted-foreground">손잡이를 이보다 올리면 이 방의 불이 꺼져요.</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <NumberInput label="들어 있는 마이크" unit="대" value={room.includedMics} helperText="여기까지는 돈을 더 받지 않아요." onChange={(includedMics) => set({ includedMics })} error={errors.includedMics} />
            <NumberInput label="최대 마이크" unit="대" value={room.maxMics} onChange={(maxMics) => set({ maxMics })} error={errors.maxMics} />
            <NumberInput label="최대 카메라" unit="대" value={room.maxCameras} helperText="0이면 카메라 없이 쓰는 방이에요." onChange={(maxCameras) => set({ maxCameras })} error={errors.maxCameras} />
          </div>
        </section>
        <section className="space-y-4">
          <h3 className={title}>사진</h3>
          <p className="text-body-sm text-muted-foreground">첫 장이 첫 화면과 방 화면에 크게 나와요. 앉는 자리가 가운데 오면 좁은 칸에서도 잘 보여요.</p>
          <RowsEditor rows={room.photos.map((image) => ({ image }))} noun="사진" blank={() => ({ image: NO_PHOTO })} onChange={(rows) => set({ photos: rows.map(({ image }) => image) })}>
            {(row, change) => <ImageField label="사진 (가로 3:2)" image={row.image.url ? row.image : null} onChange={(image) => image && change({ image })} />}
          </RowsEditor>
          {errors.photos ? <p role="alert" className="text-caption text-destructive">{errors.photos}</p> : null}
        </section>
        <section className="space-y-4">
          <h3 className={title}>공간 정보</h3>
          <RowsEditor rows={room.specs} noun="항목" blank={() => ({ name: '', value: '' })} onChange={(specs) => set({ specs })}>
            {(row, change) => (
              <>
                <TextInput label="이름" value={row.name} placeholder="앉는 자리" onChange={(name) => change({ name })} />
                <TextInput label="값" value={row.value} placeholder="책상 하나, 의자 둘" onChange={(value) => change({ value })} />
              </>
            )}
          </RowsEditor>
          <TextInput label="요금에 들어 있는 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={room.included.join('\n')} onChange={(value) => set({ included: value.split('\n') })} error={errors.included} />
        </section>
        <section className="space-y-3">
          <h3 className={title}>여는 시간</h3>
          <p className="text-body-sm text-muted-foreground">녹음실이 쉬는 날은 저절로 빠져요. 하루만 비울 때는 시간 막기에서 정해 주세요.</p>
          <WeekEditor week={room.week} onChange={(week) => set({ week })} />
          {errors.week ? <p role="alert" className="text-caption text-destructive">{errors.week}</p> : null}
        </section>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 예약 받기
          <Switch checked={room.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
