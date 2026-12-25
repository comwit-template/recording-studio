'use client'

import Link from 'next/link'
import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import type { Booking, Room, Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, pageTitle, Photo, QuoteLines, Rows } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '신청이 들어갔어요', text: '녹음실에서 확인하고 있어요. 확정하면 적어 주신 번호로 입금 방법과 함께 알려 드려요.' },
  confirmed: { title: '예약이 확정됐어요', text: '예약한 시각 10분 전부터 들어오실 수 있어요.' },
  cancelled: { title: '취소한 예약이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '녹음을 마쳤어요', text: '파일은 보관하는 날까지 내려받을 수 있어요.' },
}

/** 신청한 것과 파일을 지우는 날까지 한 장에 담는다. */
export function BookingCard({ booking: item, studio, room }: { booking: Booking; studio: Studio; room?: Room }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const off = item.status === 'cancelled'
  const rows = [
    { name: '예약번호', value: <span className="num font-semibold tracking-wider">{item.code}</span> },
    { name: '사람', value: `${item.people}명` },
    ...item.answers.map(({ label, value }) => ({ name: label, value })),
    { name: '예약자', value: `${item.name}, ${item.phone}` },
    ...(item.memo ? [{ name: '미리 한 말', value: item.memo }] : []),
    { name: '오시는 곳', value: studio.location.address },
  ]
  return (
    <div className={cn(container, 'grid gap-12 pt-8 pb-24 md:pt-14 md:pb-36 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
      <div>
        <h1 className={pageTitle}>{head.title}</h1>
        <p className="mt-3 text-body text-pretty text-soft-foreground">{head.text}</p>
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
        {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시각을 바꾸거나 취소하려면 <a href={`tel:${studio.contact.phone}`} className="num underline underline-offset-4">{studio.contact.phone}</a>로 전화해 주세요.</p> : null}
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
