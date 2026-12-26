'use client'

import { sampleSite } from '@/lib/site-mode'
import Link from 'next/link'
import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import type { Booking, Room, Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, QuoteLines, Rows } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '예약 확정 대기', text: '녹음실에서 일정을 확인한 후 전화나 문자로 확정 여부와 입금 방법을 안내합니다.' },
  confirmed: { title: '예약 확정', text: '예약 시작 10분 전부터 입장하실 수 있습니다.' },
  cancelled: { title: '예약 취소', text: '다른 날짜로 다시 신청할 수 있습니다.' },
  done: { title: '녹음 완료', text: '보관 기한까지 녹음 파일을 다운로드할 수 있습니다.' },
}

/** 신청한 것과 파일을 지우는 날까지 한 장에 담는다. */
export function BookingCard({ booking: item, studio, room }: { booking: Booking; studio: Studio; room?: Room }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const off = item.status === 'cancelled'
  const rows = [
    { name: '예약번호', value: <span className="num font-semibold tracking-wider">{item.code}</span> },
    { name: '인원', value: `${item.people}명` },
    ...item.answers.map(({ label, value }) => ({ name: label, value })),
    { name: '예약자', value: `${item.name}, ${item.phone}` },
    ...(item.memo ? [{ name: '요청 사항', value: item.memo }] : []),
    { name: '녹음실 주소', value: studio.location.address },
  ]
  return (
    <div className={cn(container, 'grid gap-12 pt-8 pb-24 md:pt-14 md:pb-36 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{sampleSite ? '체험 · ' : ''}{head.title}</h1>
        <p className="mt-3 text-body text-pretty text-soft-foreground">{sampleSite ? '이 브라우저에만 저장한 체험 기록입니다. 실제 예약 접수나 결제, 연락은 없습니다.' : head.text}</p>
        <p className={cn('mt-10 text-title-lg', off && 'text-muted-foreground')}>{item.roomName}, {dayLabel(item.day)} {lengthLabel(item.minutes)}</p>
        <p className={cn('num mt-2 text-[2.75rem] leading-none font-medium tracking-[-0.03em] md:text-[5rem]', off && 'text-muted-foreground line-through decoration-2')}>{clock(item.start)} – {clock(item.start + item.minutes)}</p>
        <Rows rows={rows} className="mt-9" />
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시간을 변경하거나 취소하려면 <a href={`tel:${studio.contact.phone}`} className="num underline underline-offset-4">{studio.contact.phone}</a>로 전화해 주세요.</p> : null}
      </div>
      <aside className="self-start">
        {room ? <Photo image={room.photos[0]} alt={room.name} eager sizes="(min-width: 1024px) 24rem, 100vw" className={cn('mb-8 aspect-[3/2] w-full rounded-control', off && 'brightness-[.42] saturate-50')} /> : null}
        <QuoteLines lines={item.lines} total={item.total} />
        <h2 className="mt-12 text-title-md font-semibold">녹음하기 전에</h2>
        <dl className="mt-3 border-t border-border">
          {studio.guides.map(({ title, text }) => (
            <div key={title} className="border-b border-border py-4"><dt className="text-body font-medium">{title}</dt><dd className="mt-1 text-body-sm text-pretty text-soft-foreground">{text}</dd></div>
          ))}
        </dl>
      </aside>
    </div>
  )
}
