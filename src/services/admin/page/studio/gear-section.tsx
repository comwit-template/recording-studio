'use client'

import type { Gear, Studio } from '@/lib/studio'
import { AdminSection, ImageField, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)

/** 장비 화면에 보이는 것. 요금은 콘솔 손잡이에서 정한다. */
export function GearSection({ studio, onChange }: { studio: Studio; onChange(gear: Gear[]): void }) {
  return (
    <AdminSection title="장비" description="모델 이름은 가지고 계신 것으로 바꿔 주세요. 비워 두면 나오지 않아요.">
      <RowsEditor rows={studio.gear} noun="장비" blank={(): Gear => ({ id: newId(), name: '', model: '', text: '', image: studio.gear[0]?.image ?? { url: '', width: 1024, height: 1024 } })} onChange={onChange}>
        {(row, change) => (
          <>
            <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
            <TextInput label="모델" value={row.model} onChange={(model) => change({ model })} />
            <TextInput label="설명" value={row.text} onChange={(text) => change({ text })} />
            <ImageField label="사진 (정사각형)" image={row.image.url ? row.image : null} onChange={(image) => image && change({ image })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
