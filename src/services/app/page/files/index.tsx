'use client'

import { useState } from 'react'
import { addDays, dayLabel, kstToday } from '@/lib/booking'
import { fileDays, stepOf, type StudioView } from '@/lib/studio'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { cn } from '@/lib/utils'
import { container, FileLine, pageTitle, Rows, sectionTitle, useRents } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function FilesPage() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  return studio.view.data ? <Files view={studio.view.data as StudioView} /> : null
}

/** 언제 보내고 언제 지우는지를 날짜로 먼저 보여 준다. */
function Files({ view: { studio } }: { view: StudioView }) {
  const { channels, files } = studio
  const [edit, setEdit] = useState(channels.edit[0].id)
  const [keep, setKeep] = useState(channels.keep[0].id)
  // 날짜는 브라우저에서 센다. 서버가 그린 날과 다른 날에 열어도 어긋나지 않는다.
  const { calendar } = useRents()
  const day = calendar ? addDays(kstToday(), 1) : null
  const days = day ? fileDays(studio, { edit, keep }, day) : null
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-36')}>
      <h1 className={pageTitle}>파일 받기</h1>
      <p className="mt-3 max-w-2xl text-body text-pretty text-soft-foreground">{files.how}</p>
      <div className="mt-9 flex flex-wrap gap-x-10 gap-y-5 md:mt-14">
        <Pick label="편집" steps={channels.edit} value={edit} onChange={setEdit} />
        <Pick label="보관" steps={channels.keep} value={keep} onChange={setKeep} />
      </div>
      <div className="mt-10 min-h-72 border-t border-foreground pt-8 sm:min-h-52 md:pt-12">
        {days && day ? <><p className="mb-7 text-body md:mb-10">{dayLabel(day)}에 녹음하면</p><FileLine days={days} /></> : null}
      </div>
      <p aria-live="polite" className="mt-8 text-body text-pretty text-soft-foreground">{stepOf(channels.edit, edit).text} {stepOf(channels.keep, keep).text}</p>
      <div className="grid gap-14 pt-20 md:grid-cols-12 md:gap-10 md:pt-32">
        <section className="md:col-span-7">
          <h2 className={sectionTitle}>원본 수령과 파일 관리</h2>
          <Rows wide className="mt-6" rows={files.guides.map(({ title, text }) => ({ name: title, value: text }))} />
        </section>
        <section className="md:col-span-4 md:col-start-9">
          <h2 className={sectionTitle}>노래·글을 녹음해 공개할 때</h2>
          <p className="mt-6 border-t border-foreground pt-4 text-body text-pretty text-soft-foreground">{files.rights}</p>
        </section>
      </div>
    </div>
  )
}

function Pick({ label, steps, value, onChange }: { label: string; steps: StudioView['studio']['channels']['edit']; value: string; onChange(id: string): void }) {
  return (
    <div>
      <p className="mb-2 text-label text-muted-foreground">{label}</p>
      <SegmentedControl aria-label={label} size="md" options={steps.map(({ id, name }) => ({ value: id, label: name }))} value={value} onValueChange={onChange} className="h-12" />
    </div>
  )
}
