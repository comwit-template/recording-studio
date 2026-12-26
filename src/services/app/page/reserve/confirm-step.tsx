'use client'

import { sampleSite } from '@/lib/site-mode'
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
    { name: '이용 일시', value: `${dayLabel(day)} ${clock(start)} – ${clock(start + mix.minutes)}, ${lengthLabel(mix.minutes)}` },
    { name: '인원', value: `${mix.people}명` },
    ...mixRows(studio, mix).map(({ label, value }) => ({ name: label, value })),
    { name: '예약자', value: [person.name, person.phone].filter(Boolean).join(', ') },
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [{ name: label, value: person.answers[id] }] : [])),
    ...(person.memo.trim() ? [{ name: '요청 사항', value: person.memo }] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>예약 신청 내용 확인</h1>
      <Rows rows={rows} className="mt-8" />
      <QuoteLines {...price} className="mt-10 lg:hidden" />
      <h2 className="mt-14 text-title-lg font-semibold">녹음 파일</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{studio.files.how} {stepOf(studio.channels.keep, mix.keep).text}</p>
      <FileLine days={fileDays(studio, mix, day)} className="mt-8" />
      <p className="mt-8 rounded-control bg-primary-surface px-4 py-3.5 text-body text-pretty">{studio.files.rights}</p>
      <h2 className="mt-14 text-title-lg font-semibold">{sampleSite ? '예약 신청 체험' : '예약 확정과 입금'}</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">{sampleSite ? '체험 후 예약번호와 확정 대기 상태를 확인할 수 있습니다. 녹음실에서 따로 연락하지 않습니다.' : '신청 시 결제는 없습니다. 녹음실에서 일정을 확인한 후 전화나 문자로 예약 확정 여부와 입금 방법을 안내합니다.'}</p>
      {studio.refunds.length ? <><h2 className="mt-10 text-title-md font-semibold">취소 시 환불 기준</h2><Rows className="mt-3" rows={studio.refunds.map(({ when, back }) => ({ name: when, value: back }))} /></> : null}
      <SampleNote className="mt-6 lg:hidden" />
    </>
  )
}
