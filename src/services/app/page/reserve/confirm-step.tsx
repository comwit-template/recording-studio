'use client'

import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import { fileDays, mixRows, stepOf, type Question, type Studio } from '@/lib/studio'
import { FileLine, pageTitle, QuoteLines, Rows } from '@/services/app/_components'
import type { Person } from './person-step'
import { SampleNote } from './summary'
import type { Draft } from './use-draft'

export function ConfirmStep({ studio, draft, person, questions }: { studio: Studio; draft: Draft; person: Person; questions: Question[] }) {
  const { room, day, start, mix, price } = draft
  if (!room || !day || start === null || !price) return null
  const rows = [
    { name: '방', value: room.name },
    { name: '시각', value: `${dayLabel(day)} ${clock(start)} – ${clock(start + mix.minutes)}, ${lengthLabel(mix.minutes)}` },
    { name: '사람', value: `${mix.people}명` },
    ...mixRows(studio, mix).map(({ label, value }) => ({ name: label, value })),
    { name: '예약자', value: [person.name, person.phone].filter(Boolean).join(', ') },
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [{ name: label, value: person.answers[id] }] : [])),
    ...(person.memo.trim() ? [{ name: '미리 하고 싶은 말', value: person.memo }] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      <Rows rows={rows} className="mt-8" />
      <QuoteLines {...price} className="mt-10 lg:hidden" />
      <h2 className="mt-14 text-title-lg font-semibold">녹음 파일</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{studio.files.how} {stepOf(studio.channels.keep, mix.keep).text}</p>
      <FileLine days={fileDays(studio, mix, day)} className="mt-8" />
      <p className="mt-8 rounded-control bg-primary-surface px-4 py-3.5 text-body text-pretty">{studio.files.rights}</p>
      <h2 className="mt-14 text-title-lg font-semibold">신청한 다음에는</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">녹음실에서 확인하고 전화나 문자로 확정과 입금 방법을 알려 드려요. 지금은 돈을 내지 않아요.</p>
      {studio.refunds.length ? <><h2 className="mt-10 text-title-md font-semibold">취소하면</h2><Rows className="mt-3" rows={studio.refunds.map(({ when, back }) => ({ name: when, value: back }))} /></> : null}
      <SampleNote className="mt-6 lg:hidden" />
    </>
  )
}
