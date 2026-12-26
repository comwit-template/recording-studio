'use client'

import { stepOf, type RentCalendar, type StudioView } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { DeskPanel, pageTitle, Rows } from '@/services/app/_components'
import type { Draft } from './use-draft'

/** 첫 화면과 같은 손잡이. 고른 칸이 무엇을 뜻하는지 아래에 풀어 적는다. */
export function MixStep({ view, draft, calendar }: { view: StudioView; draft: Draft; calendar: RentCalendar | null }) {
  const { studio } = view
  const { control: { desk, apply, repair }, mix } = draft
  const { channels } = studio
  return (
    <>
      <h1 className={pageTitle}>녹음실과 옵션 선택</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        {studio.presets.map((preset) => <Button key={preset.id} type="button" variant="outline" className="h-11 bg-card px-4 font-medium" onClick={() => apply(preset)}>{preset.name}</Button>)}
      </div>
      <DeskPanel view={view} control={draft.control} calendar={calendar} className="mt-4 max-lg:-mx-5 max-lg:rounded-none sm:max-lg:-mx-10" />
      {desk.fix ? (
        <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-control bg-foreground px-5 py-4 text-background">
          <p className="text-body">조건에 맞는 방이 없습니다. {desk.channels.filter(({ key }) => desk.fix!.keys.includes(key)).map(({ label }) => label).join(', ')} 조건을 조정하면 {desk.fix.room.name}을 이용할 수 있습니다.</p>
          <Button type="button" className="h-11 bg-background px-5 text-foreground hover:bg-card" onClick={repair}>조건 조정</Button>
        </div>
      ) : null}
      <Rows wide className="mt-9" rows={[
        { name: `엔지니어 ${stepOf(channels.engineer, mix.engineer).name}`, value: stepOf(channels.engineer, mix.engineer).text },
        { name: `편집 ${stepOf(channels.edit, mix.edit).name}`, value: stepOf(channels.edit, mix.edit).text },
        { name: `보관 ${stepOf(channels.keep, mix.keep).name}`, value: stepOf(channels.keep, mix.keep).text },
      ]} />
    </>
  )
}
